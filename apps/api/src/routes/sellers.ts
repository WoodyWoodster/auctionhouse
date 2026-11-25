import { findSellerByUserId } from "@auctionhouse/db";
import { TraderStatus } from "@auctionhouse/domain";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../context";
import { primaryDatabase } from "../middleware/database";
import { requireUser } from "../middleware/session";
import { registerSeller } from "../use-cases/register-seller";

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
	.post("/", zValidator("json", registerBody), async (c) => {
		const seller = await registerSeller(c.var.db, { userId: c.var.user.id, ...c.req.valid("json") });
		return c.json({ seller }, 201);
	});
