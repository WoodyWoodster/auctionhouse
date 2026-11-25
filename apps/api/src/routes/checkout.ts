import { findOrderDetails, listOrdersForBuyer } from "@auctionhouse/db";
import { APP_SCHEME, CheckoutReturn } from "@auctionhouse/domain";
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

const checkoutBody = z.object({ listingId: z.uuid(), returnTo: z.enum(CheckoutReturn).default(CheckoutReturn.Web) });
const orderParam = z.object({ id: z.uuid() });
const ORDER_PATH = "/orders";
const APP_RETURN_PATH = "/api/app-return/orders";

export function orderReturnUrl(baseUrl: string, returnTo: CheckoutReturn): (orderId: string) => string {
	const path = returnTo === CheckoutReturn.App ? APP_RETURN_PATH : ORDER_PATH;
	return (orderId) => new URL(`${path}/${orderId}`, baseUrl).toString();
}

export const checkoutRoutes = new Hono<AppEnv>()
	.get("/app-return/orders/:id", zValidator("param", orderParam), (c) =>
		c.redirect(`${APP_SCHEME}://orders/${c.req.valid("param").id}`),
	)
	.post("/checkout", primaryDatabase, requireUser, zValidator("json", checkoutBody), async (c) => {
		const started = await startCheckout(c.var.db, c.env.LISTING, createStripeGateway(createStripe(c.env)), {
			buyerId: c.var.user.id,
			listingIds: [c.req.valid("json").listingId],
			successUrl: orderReturnUrl(c.env.BETTER_AUTH_URL, c.req.valid("json").returnTo),
			cancelUrl: orderReturnUrl(c.env.BETTER_AUTH_URL, c.req.valid("json").returnTo),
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
