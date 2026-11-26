import { connectDatabase, findListingById, ListingSort } from "@auctionhouse/db";
import { FunnelEvent, ListingStatus, MAX_IMAGE_BYTES, MAX_REPORT_DETAILS_LENGTH, MIN_APPEAL_NOTE_LENGTH } from "@auctionhouse/domain";
import { zValidator } from "@hono/zod-validator";
import { type Context, Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../context";
import { createCloudflareMailer } from "../email/cloudflare-mailer";
import { primaryDatabase, readDatabase } from "../middleware/database";
import { createListingScreener } from "../moderation/listing-screener";
import { requireUser } from "../middleware/session";
import { addListingImage, removeListingImage } from "../use-cases/add-listing-image";
import { browseListings } from "../use-cases/browse-listings";
import { createListing } from "../use-cases/create-listing";
import { editListing } from "../use-cases/edit-listing";
import { UseCaseError, UseCaseErrorCode } from "../use-cases/errors";
import { recordListingEvent } from "../use-cases/funnel";
import { notifyListingRemoved } from "../use-cases/moderation-notifications";
import type { Mailer, TextModerator } from "../use-cases/ports";
import { publishListing } from "../use-cases/publish-listing";
import { appealRemoval } from "../use-cases/reports";
import { ScreeningOutcome, screenListing } from "../use-cases/screen-listing";
import { withdrawListing } from "../use-cases/withdraw-listing";
import { imageFileName } from "./images";
import { imageView, withImages } from "./listing-view";

export const MAX_PRICE_MINOR_UNITS = 100_000_00;
const MAX_PAGE = 500;
const ATTRIBUTE_QUERY_PREFIX = "attr.";
const GRADE_QUERY_KEY = "grade";
const MAX_ATTRIBUTE_ENTRIES = 24;

const createBody = z
	.object({
		title: z.string().trim().min(3).max(120),
		description: z.string().trim().min(1).max(5000),
		categoryId: z.string().min(1).max(200),
		conditionGrade: z.string().min(1).max(60),
		attributes: z.record(z.string().max(60), z.union([z.string().max(200), z.number()])).default({}),
		declarationAccepted: z.boolean().default(false),
		priceMinorUnits: z.number().int().positive().max(MAX_PRICE_MINOR_UNITS),
		shippingMinorUnits: z.number().int().min(0).max(MAX_PRICE_MINOR_UNITS).optional(),
		shippingProfileId: z.uuid().optional(),
		quantity: z.number().int().positive().max(999),
	})
	.refine((body) => (body.shippingMinorUnits === undefined) !== (body.shippingProfileId === undefined), {
		path: ["shippingMinorUnits"],
	});

const editBody = z.object({
	title: z.string().trim().min(3).max(120),
	description: z.string().trim().min(1).max(5000),
	priceMinorUnits: z.number().int().positive().max(MAX_PRICE_MINOR_UNITS),
	quantity: z.number().int().positive().max(999).optional(),
});

const appealBody = z.object({ note: z.string().trim().min(MIN_APPEAL_NOTE_LENGTH).max(MAX_REPORT_DETAILS_LENGTH) });

const browseQuery = z.object({
	vertical: z.string().max(60).optional(),
	category: z.string().max(200).optional(),
	seller: z.uuid().optional(),
	q: z.string().max(200).optional(),
	min_price: z.coerce.number().int().min(0).max(MAX_PRICE_MINOR_UNITS).optional(),
	max_price: z.coerce.number().int().min(0).max(MAX_PRICE_MINOR_UNITS).optional(),
	sort: z.enum(ListingSort).optional(),
	page: z.coerce.number().int().min(1).max(MAX_PAGE).default(1),
});

function attributeQueries(all: Record<string, string[]>): Record<string, string[]> {
	const entries = Object.entries(all)
		.filter(([key]) => key.startsWith(ATTRIBUTE_QUERY_PREFIX))
		.slice(0, MAX_ATTRIBUTE_ENTRIES)
		.map(([key, values]) => [key.slice(ATTRIBUTE_QUERY_PREFIX.length), values] as const);
	return Object.fromEntries(entries);
}

const listingParam = z.object({ id: z.uuid() });
const imageParam = z.object({ id: z.uuid(), file: imageFileName });
const CONTENT_LENGTH_HEADER = "content-length";

async function readLimited(request: Request, maxBytes: number): Promise<Uint8Array> {
	const declared = Number(request.headers.get(CONTENT_LENGTH_HEADER));
	if (declared > maxBytes || !request.body) {
		throw new UseCaseError(declared > maxBytes ? UseCaseErrorCode.ImageTooLarge : UseCaseErrorCode.ImageTypeUnsupported);
	}
	const chunks: Uint8Array[] = [];
	let total = 0;
	for await (const chunk of request.body) {
		total += chunk.byteLength;
		if (total > maxBytes) {
			throw new UseCaseError(UseCaseErrorCode.ImageTooLarge);
		}
		chunks.push(chunk);
	}
	const bytes = new Uint8Array(total);
	let offset = 0;
	for (const chunk of chunks) {
		bytes.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return bytes;
}

async function screenAndNotify(
	c: Context<AppEnv>,
	screener: TextModerator,
	mailer: Mailer | null,
	listingId: string,
): Promise<void> {
	const outcome = await screenListing(c.var.db, c.env.LISTING, screener, listingId);
	if (outcome === ScreeningOutcome.Removed && mailer) {
		await notifyListingRemoved(c.var.db, mailer, { listingId, wasAlreadyRemoved: false }, c.env.BETTER_AUTH_URL);
	}
}

function screenInBackground(c: Context<AppEnv>, listingId: string): void {
	const screener = createListingScreener(c.env);
	if (screener === null) {
		return;
	}
	c.executionCtx.waitUntil(
		screenAndNotify(c, screener, createCloudflareMailer(c.env), listingId).catch((error: unknown) => {
			console.error(JSON.stringify({ message: "listing_screening_failed", listingId, error: String(error) }));
		}),
	);
}

export const listingRoutes = new Hono<AppEnv>()
	.get("/", readDatabase, zValidator("query", browseQuery), async (c) => {
		const query = c.req.valid("query");
		const all = c.req.queries();
		const result = await browseListings(
			c.var.db,
			{
				...(query.vertical ? { verticalId: query.vertical } : {}),
				...(query.category ? { categoryId: query.category } : {}),
				...(query.seller ? { sellerId: query.seller } : {}),
				...(query.q ? { query: query.q } : {}),
				...(query.min_price === undefined ? {} : { minPriceMinorUnits: query.min_price }),
				...(query.max_price === undefined ? {} : { maxPriceMinorUnits: query.max_price }),
				...(query.sort ? { sort: query.sort } : {}),
				conditionGrades: all[GRADE_QUERY_KEY] ?? [],
				attributes: attributeQueries(all),
				page: query.page,
			},
			new Date(),
		);
		return c.json({ ...result, listings: await withImages(c.var.db, result.listings) });
	})
	.get("/:id", readDatabase, zValidator("param", listingParam), async (c) => {
		const listing = await findListingById(c.var.db, c.req.valid("param").id);
		if (!listing || listing.status !== ListingStatus.Active) {
			return c.json({ error: "listing_not_found" }, 404);
		}
		const [withPhotos] = await withImages(c.var.db, [listing]);
		c.executionCtx.waitUntil(
			connectDatabase(c.env.DB.connectionString).then((db) =>
				recordListingEvent(db, FunnelEvent.ListingView, listing.id, new Date()),
			),
		);
		return c.json({ listing: withPhotos });
	})
	.post("/:id/images", primaryDatabase, requireUser, zValidator("param", listingParam), async (c) => {
		const image = await addListingImage(c.var.db, c.env.IMAGES, {
			userId: c.var.user.id,
			listingId: c.req.valid("param").id,
			bytes: await readLimited(c.req.raw, MAX_IMAGE_BYTES),
		});
		return c.json({ image: imageView(image) }, 201);
	})
	.delete("/:id/images/:file", primaryDatabase, requireUser, zValidator("param", imageParam), async (c) => {
		const { id, file } = c.req.valid("param");
		await removeListingImage(c.var.db, c.env.IMAGES, { userId: c.var.user.id, listingId: id, fileName: file });
		return c.json({ deleted: true });
	})
	.post("/", primaryDatabase, requireUser, zValidator("json", createBody), async (c) => {
		const { shippingMinorUnits, shippingProfileId, ...body } = c.req.valid("json");
		const shipping = shippingProfileId ? { profileId: shippingProfileId } : { minorUnits: shippingMinorUnits ?? 0 };
		const listing = await createListing(c.var.db, { userId: c.var.user.id, ...body, shipping }, new Date());
		return c.json({ listing }, 201);
	})
	.post("/:id/publish", primaryDatabase, requireUser, zValidator("param", listingParam), async (c) => {
		const listingId = c.req.valid("param").id;
		await publishListing(c.var.db, c.env.LISTING, { userId: c.var.user.id, listingId });
		screenInBackground(c, listingId);
		return c.json({ published: true });
	})
	.patch("/:id", primaryDatabase, requireUser, zValidator("param", listingParam), zValidator("json", editBody), async (c) => {
		const listingId = c.req.valid("param").id;
		const edit = await editListing(c.var.db, c.env.LISTING, {
			userId: c.var.user.id,
			listingId,
			...c.req.valid("json"),
		});
		if (edit.needsScreening) {
			screenInBackground(c, listingId);
		}
		return c.json({ saved: true });
	})
	.post("/:id/appeal", primaryDatabase, requireUser, zValidator("param", listingParam), zValidator("json", appealBody), async (c) => {
		await appealRemoval(c.var.db, {
			userId: c.var.user.id,
			listingId: c.req.valid("param").id,
			note: c.req.valid("json").note,
		});
		return c.json({ appealed: true }, 201);
	})
	.post("/:id/withdraw", primaryDatabase, requireUser, zValidator("param", listingParam), async (c) => {
		await withdrawListing(c.var.db, c.env.LISTING, { userId: c.var.user.id, listingId: c.req.valid("param").id });
		return c.json({ withdrawn: true });
	});
