import { CheckoutReturn, Currency, FunnelEvent } from "@auctionhouse/domain";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../context";
import { primaryDatabase } from "../middleware/database";
import { requireUser } from "../middleware/session";
import { createStripe } from "../stripe/client";
import { createStripeGateway } from "../stripe/gateway";
import { recordListingEvent } from "../use-cases/funnel";
import { orderReturnUrl } from "./checkout";
import { addToCart, checkOutCart, removeFromCart, viewCart } from "../use-cases/cart";
import { imagePath } from "../use-cases/image-storage";

const itemBody = z.object({ listingId: z.uuid() });
const cartCheckoutBody = z
	.object({ returnTo: z.enum(CheckoutReturn).default(CheckoutReturn.Web), currency: z.enum(Currency).optional() })
	.default({ returnTo: CheckoutReturn.Web });
const itemParam = z.object({ listingId: z.uuid() });

async function cartResponse(c: { var: AppEnv["Variables"]; env: Env }) {
	const view = await viewCart(c.var.db, c.env.CART, c.env.LISTING, c.var.user.id);
	return {
		...view,
		groups: view.groups.map((group) => ({
			...group,
			items: group.items.map(({ image, ...item }) => ({
				...item,
				imageUrl: image ? imagePath(image.storageKey) : null,
				imageWidth: image?.width ?? null,
				imageHeight: image?.height ?? null,
			})),
		})),
	};
}

export const cartRoutes = new Hono<AppEnv>()
	.get("/", primaryDatabase, requireUser, async (c) => c.json({ cart: await cartResponse(c) }))
	.get("/live", primaryDatabase, requireUser, (c) =>
		c.env.CART.get(c.env.CART.idFromName(c.var.user.id)).fetch(c.req.raw),
	)
	.post("/items", primaryDatabase, requireUser, zValidator("json", itemBody), async (c) => {
		await addToCart(c.var.db, c.env.CART, c.env.LISTING, c.var.user.id, c.req.valid("json").listingId);
		c.executionCtx.waitUntil(
			recordListingEvent(c.var.db, FunnelEvent.AddToCart, c.req.valid("json").listingId, new Date()),
		);
		return c.json({ cart: await cartResponse(c) }, 201);
	})
	.delete("/items/:listingId", primaryDatabase, requireUser, zValidator("param", itemParam), async (c) => {
		await removeFromCart(c.env.CART, c.env.LISTING, c.var.user.id, c.req.valid("param").listingId);
		return c.json({ cart: await cartResponse(c) });
	})
	.post("/checkout", primaryDatabase, requireUser, zValidator("json", cartCheckoutBody), async (c) => {
		const returnUrl = orderReturnUrl(c.env.BETTER_AUTH_URL, c.req.valid("json").returnTo);
		const started = await checkOutCart(c.var.db, c.env.CART, c.env.LISTING, createStripeGateway(createStripe(c.env)), {
			buyerId: c.var.user.id,
			currency: c.req.valid("json").currency,
			successUrl: returnUrl,
			cancelUrl: returnUrl,
		});
		return c.json(started, 201);
	});
