import {
	findSellerByUserId,
	listListingsBySeller,
	listRestrictionsForListings,
	listSellerDebts,
	listSubOrdersForSeller,
} from "@auctionhouse/db";
import { ListingStatus, Region, TraderStatus } from "@auctionhouse/domain";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../context";
import { primaryDatabase } from "../middleware/database";
import { requireUser } from "../middleware/session";
import { createStripe } from "../stripe/client";
import { createStripeGateway } from "../stripe/gateway";
import { refreshSellerPayoutStatus, startSellerOnboarding } from "../use-cases/onboard-seller";
import { registerSeller } from "../use-cases/register-seller";
import { addShippingProfile, changeShippingProfilePrice, viewShippingProfiles } from "../use-cases/shipping-profiles";
import { MAX_PRICE_MINOR_UNITS } from "./listings";
import { withImages } from "./listing-view";

const ONBOARDING_RETURN_PATH = "/sell/onboarding/complete";
const ONBOARDING_REFRESH_PATH = "/sell/onboarding";

const registerBody = z.object({
	displayName: z.string().trim().min(2).max(60),
	traderStatus: z.enum(TraderStatus),
	region: z.enum(Region).default(Region.US),
});

const shippingPrice = z.number().int().min(0).max(MAX_PRICE_MINOR_UNITS);
const shippingProfileBody = z.object({ name: z.string().trim().min(2).max(60), priceMinorUnits: shippingPrice });
const shippingProfilePriceBody = z.object({ priceMinorUnits: shippingPrice });
const shippingProfileParam = z.object({ id: z.uuid() });

export const sellerRoutes = new Hono<AppEnv>()
	.use("/*", primaryDatabase, requireUser)
	.get("/me", async (c) => {
		const seller = await findSellerByUserId(c.var.db, c.var.user.id);
		return c.json({ seller: seller ?? null, debts: seller ? await listSellerDebts(c.var.db, seller.id) : [] });
	})
	.get("/me/listings", async (c) => {
		const seller = await findSellerByUserId(c.var.db, c.var.user.id);
		const listings = seller ? await withImages(c.var.db, await listListingsBySeller(c.var.db, seller.id)) : [];
		const restrictions = await listRestrictionsForListings(
			c.var.db,
			listings.filter((listing) => listing.status === ListingStatus.Removed).map((listing) => listing.id),
		);
		return c.json({
			listings: listings.map((listing) => ({
				...listing,
				removalReason: restrictions.find((row) => row.listingId === listing.id)?.statementOfReasons ?? null,
			})),
		});
	})
	.get("/me/sub-orders", async (c) => {
		const seller = await findSellerByUserId(c.var.db, c.var.user.id);
		return c.json({ subOrders: seller ? await listSubOrdersForSeller(c.var.db, seller.id) : [] });
	})
	.post("/", zValidator("json", registerBody), async (c) => {
		const seller = await registerSeller(c.var.db, { userId: c.var.user.id, ...c.req.valid("json") });
		return c.json({ seller }, 201);
	})
	.get("/me/shipping-profiles", async (c) =>
		c.json({ shippingProfiles: await viewShippingProfiles(c.var.db, c.var.user.id) }),
	)
	.post("/me/shipping-profiles", zValidator("json", shippingProfileBody), async (c) => {
		const shippingProfile = await addShippingProfile(c.var.db, { userId: c.var.user.id, ...c.req.valid("json") });
		return c.json({ shippingProfile }, 201);
	})
	.patch(
		"/me/shipping-profiles/:id",
		zValidator("param", shippingProfileParam),
		zValidator("json", shippingProfilePriceBody),
		async (c) => {
			const shippingProfile = await changeShippingProfilePrice(c.var.db, {
				userId: c.var.user.id,
				profileId: c.req.valid("param").id,
				priceMinorUnits: c.req.valid("json").priceMinorUnits,
			});
			return c.json({ shippingProfile });
		},
	)
	.post("/onboarding", async (c) => {
		const url = await startSellerOnboarding(c.var.db, createStripeGateway(createStripe(c.env)), {
			userId: c.var.user.id,
			email: c.var.user.email,
			returnUrl: new URL(ONBOARDING_RETURN_PATH, c.env.BETTER_AUTH_URL).toString(),
			refreshUrl: new URL(ONBOARDING_REFRESH_PATH, c.env.BETTER_AUTH_URL).toString(),
		});
		return c.json({ url });
	})
	.post("/onboarding/refresh", async (c) => {
		const payable = await refreshSellerPayoutStatus(c.var.db, createStripeGateway(createStripe(c.env)), c.var.user.id);
		return c.json({ payable });
	});
