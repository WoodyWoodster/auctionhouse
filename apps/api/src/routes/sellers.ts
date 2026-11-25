import { findSellerByUserId, listListingsBySeller, listSubOrdersForSeller } from "@auctionhouse/db";
import { TraderStatus } from "@auctionhouse/domain";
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
import { withImages } from "./listing-view";

const ONBOARDING_RETURN_PATH = "/sell/onboarding/complete";
const ONBOARDING_REFRESH_PATH = "/sell/onboarding";

const registerBody = z.object({
	displayName: z.string().trim().min(2).max(60),
	traderStatus: z.enum(TraderStatus),
});

export const sellerRoutes = new Hono<AppEnv>()
	.use("/*", primaryDatabase, requireUser)
	.get("/me", async (c) => {
		const seller = await findSellerByUserId(c.var.db, c.var.user.id);
		return c.json({ seller: seller ?? null });
	})
	.get("/me/listings", async (c) => {
		const seller = await findSellerByUserId(c.var.db, c.var.user.id);
		return c.json({
			listings: seller ? await withImages(c.var.db, await listListingsBySeller(c.var.db, seller.id)) : [],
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
