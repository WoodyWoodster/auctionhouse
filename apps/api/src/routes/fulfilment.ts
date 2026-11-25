import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../context";
import { requireAdmin } from "../middleware/admin";
import { primaryDatabase } from "../middleware/database";
import { requireUser } from "../middleware/session";
import { createStripe } from "../stripe/client";
import { createStripeGateway } from "../stripe/gateway";
import { confirmDelivery, markShipped, refundSubOrder } from "../use-cases/fulfil-order";
import { reviewTaxExposure } from "../use-cases/tax-exposure";

const subOrderParam = z.object({ id: z.uuid() });
const shipBody = z.object({ trackingNumber: z.string().trim().min(3).max(64) });

export const fulfilmentRoutes = new Hono<AppEnv>()
	.post("/sub-orders/:id/ship", primaryDatabase, requireUser, zValidator("param", subOrderParam), zValidator("json", shipBody), async (c) => {
		await markShipped(c.var.db, {
			sellerUserId: c.var.user.id,
			subOrderId: c.req.valid("param").id,
			trackingNumber: c.req.valid("json").trackingNumber,
		});
		return c.json({ shipped: true });
	})
	.post("/sub-orders/:id/confirm-delivery", primaryDatabase, requireUser, zValidator("param", subOrderParam), async (c) => {
		await confirmDelivery(c.var.db, createStripeGateway(createStripe(c.env)), {
			buyerId: c.var.user.id,
			subOrderId: c.req.valid("param").id,
		});
		return c.json({ delivered: true });
	})
	.post("/admin/sub-orders/:id/refund", primaryDatabase, requireUser, requireAdmin, zValidator("param", subOrderParam), async (c) => {
		await refundSubOrder(c.var.db, createStripeGateway(createStripe(c.env)), c.req.valid("param").id);
		return c.json({ refunded: true });
	})
	.get("/admin/tax-exposure", primaryDatabase, requireUser, requireAdmin, async (c) =>
		c.json({ jurisdictions: await reviewTaxExposure(c.var.db, new Date()) }),
	);
