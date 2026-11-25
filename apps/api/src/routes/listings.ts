import { findListingById, listActiveListings } from "@auctionhouse/db";
import { ListingCondition, ListingStatus } from "@auctionhouse/domain";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../context";
import { primaryDatabase, readDatabase } from "../middleware/database";
import { requireUser } from "../middleware/session";
import { createListing } from "../use-cases/create-listing";
import { publishListing } from "../use-cases/publish-listing";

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

export const listingRoutes = new Hono<AppEnv>()
	.get("/", readDatabase, async (c) => c.json({ listings: await listActiveListings(c.var.db, BROWSE_PAGE_SIZE) }))
	.get("/:id", readDatabase, zValidator("param", listingParam), async (c) => {
		const listing = await findListingById(c.var.db, c.req.valid("param").id);
		if (!listing || listing.status !== ListingStatus.Active) {
			return c.json({ error: "listing_not_found" }, 404);
		}
		return c.json({ listing });
	})
	.post("/", primaryDatabase, requireUser, zValidator("json", createBody), async (c) => {
		const listing = await createListing(c.var.db, { userId: c.var.user.id, ...c.req.valid("json") });
		return c.json({ listing }, 201);
	})
	.post("/:id/publish", primaryDatabase, requireUser, zValidator("param", listingParam), async (c) => {
		await publishListing(c.var.db, c.env.LISTING, { userId: c.var.user.id, listingId: c.req.valid("param").id });
		return c.json({ published: true });
	});
