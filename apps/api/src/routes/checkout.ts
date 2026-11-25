import { findOrderDetails, listOrdersForBuyer } from "@auctionhouse/db";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../context";
import { primaryDatabase } from "../middleware/database";
import { requireUser } from "../middleware/session";
import { createStripe } from "../stripe/client";
import { createStripeGateway } from "../stripe/gateway";
import { UseCaseError, UseCaseErrorCode } from "../use-cases/errors";
import { startCheckout } from "../use-cases/start-checkout";

const checkoutBody = z.object({ listingId: z.uuid() });
const orderParam = z.object({ id: z.uuid() });

function orderUrl(baseUrl: string, orderId: string): string {
	return new URL(`/orders/${orderId}`, baseUrl).toString();
}

export const checkoutRoutes = new Hono<AppEnv>()
	.post("/checkout", primaryDatabase, requireUser, zValidator("json", checkoutBody), async (c) => {
		const started = await startCheckout(c.var.db, c.env.LISTING, createStripeGateway(createStripe(c.env)), {
			buyerId: c.var.user.id,
			listingIds: [c.req.valid("json").listingId],
			successUrl: (orderId) => orderUrl(c.env.BETTER_AUTH_URL, orderId),
			cancelUrl: (orderId) => orderUrl(c.env.BETTER_AUTH_URL, orderId),
		});
		return c.json(started, 201);
	})
	.get("/orders", primaryDatabase, requireUser, async (c) => c.json({ orders: await listOrdersForBuyer(c.var.db, c.var.user.id) }))
	.get("/orders/:id", primaryDatabase, requireUser, zValidator("param", orderParam), async (c) => {
		const details = await findOrderDetails(c.var.db, c.req.valid("param").id);
		if (!details || details.order.buyerId !== c.var.user.id) {
			throw new UseCaseError(UseCaseErrorCode.OrderNotFound);
		}
		return c.json(details);
	});
