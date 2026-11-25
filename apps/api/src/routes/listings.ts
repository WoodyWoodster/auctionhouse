import { findListingById, listActiveListings } from "@auctionhouse/db";
import { ListingCondition, ListingStatus, MAX_IMAGE_BYTES } from "@auctionhouse/domain";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../context";
import { primaryDatabase, readDatabase } from "../middleware/database";
import { requireUser } from "../middleware/session";
import { addListingImage, removeListingImage } from "../use-cases/add-listing-image";
import { createListing } from "../use-cases/create-listing";
import { UseCaseError, UseCaseErrorCode } from "../use-cases/errors";
import { publishListing } from "../use-cases/publish-listing";
import { imageFileName, imageUrl } from "./images";
import { withImages } from "./listing-view";

const MAX_PRICE_MINOR_UNITS = 100_000_00;
const BROWSE_PAGE_SIZE = 48;

const createBody = z.object({
	title: z.string().trim().min(3).max(120),
	description: z.string().trim().min(1).max(5000),
	condition: z.enum(ListingCondition),
	priceMinorUnits: z.number().int().positive().max(MAX_PRICE_MINOR_UNITS),
	shippingMinorUnits: z.number().int().min(0).max(MAX_PRICE_MINOR_UNITS),
	quantity: z.number().int().positive().max(999),
});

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

export const listingRoutes = new Hono<AppEnv>()
	.get("/", readDatabase, async (c) =>
		c.json({ listings: await withImages(c.var.db, await listActiveListings(c.var.db, BROWSE_PAGE_SIZE)) }),
	)
	.get("/:id", readDatabase, zValidator("param", listingParam), async (c) => {
		const listing = await findListingById(c.var.db, c.req.valid("param").id);
		if (!listing || listing.status !== ListingStatus.Active) {
			return c.json({ error: "listing_not_found" }, 404);
		}
		const [withPhotos] = await withImages(c.var.db, [listing]);
		return c.json({ listing: withPhotos });
	})
	.post("/:id/images", primaryDatabase, requireUser, zValidator("param", listingParam), async (c) => {
		const image = await addListingImage(c.var.db, c.env.IMAGES, {
			userId: c.var.user.id,
			listingId: c.req.valid("param").id,
			bytes: await readLimited(c.req.raw, MAX_IMAGE_BYTES),
		});
		return c.json({ image: { url: imageUrl(image.storageKey), position: image.position } }, 201);
	})
	.delete("/:id/images/:file", primaryDatabase, requireUser, zValidator("param", imageParam), async (c) => {
		const { id, file } = c.req.valid("param");
		await removeListingImage(c.var.db, c.env.IMAGES, { userId: c.var.user.id, listingId: id, fileName: file });
		return c.json({ deleted: true });
	})
	.post("/", primaryDatabase, requireUser, zValidator("json", createBody), async (c) => {
		const listing = await createListing(c.var.db, { userId: c.var.user.id, ...c.req.valid("json") });
		return c.json({ listing }, 201);
	})
	.post("/:id/publish", primaryDatabase, requireUser, zValidator("param", listingParam), async (c) => {
		await publishListing(c.var.db, c.env.LISTING, { userId: c.var.user.id, listingId: c.req.valid("param").id });
		return c.json({ published: true });
	});
