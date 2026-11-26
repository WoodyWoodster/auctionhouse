import { CheckoutReturn, Currency, FunnelEvent } from "@auctionhouse/domain";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { createMiddleware } from "hono/factory";
import { z } from "zod";
import type { AppEnv } from "../context";
import { forgetGuest, identifyCartOwner, readGuestId, rememberGuest } from "../middleware/cart-owner";
import { inBackground, primaryDatabase } from "../middleware/database";
import { limitGuestCartAdds } from "../middleware/rate-limit";
import { requireUser } from "../middleware/session";
import { createStripe } from "../stripe/client";
import { createStripeGateway } from "../stripe/gateway";
import { addToCart, checkOutCart, EMPTY_CART, openLiveCart, removeFromCart, viewCart } from "../use-cases/cart";
import { type CartOwner, CartOwnerKind, newGuestCart, userCart } from "../use-cases/cart-owner";
import { UseCaseError, UseCaseErrorCode } from "../use-cases/errors";
import { recordListingEvent } from "../use-cases/funnel";
import { imagePath } from "../use-cases/image-storage";
import { mergeGuestCart, NOTHING_MERGED } from "../use-cases/merge-guest-cart";
import { orderReturnUrl } from "./checkout";

const itemBody = z.object({ listingId: z.uuid() });
const cartCheckoutBody = z
	.object({ returnTo: z.enum(CheckoutReturn).default(CheckoutReturn.Web), currency: z.enum(Currency).optional() })
	.default({ returnTo: CheckoutReturn.Web });
const itemParam = z.object({ listingId: z.uuid() });
const COOKIE_HEADER = "cookie";

const answerVisitorsWithoutCookies = createMiddleware<AppEnv>(async (c, next) => {
	if (!c.req.header(COOKIE_HEADER)) {
		return c.json({ cart: EMPTY_CART });
	}
	return next();
});

async function cartResponse(c: { var: AppEnv["Variables"]; env: Env }, owner: CartOwner | null) {
	const view = owner ? await viewCart(c.var.db, c.env.CART, c.env.LISTING, owner) : EMPTY_CART;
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
	.get("/", answerVisitorsWithoutCookies, primaryDatabase, identifyCartOwner, async (c) =>
		c.json({ cart: await cartResponse(c, c.var.cartOwner) }),
	)
	.get("/live", primaryDatabase, identifyCartOwner, (c) => {
		if (!c.var.cartOwner) {
			throw new UseCaseError(UseCaseErrorCode.CartNotStarted);
		}
		return openLiveCart(c.env.CART, c.env.LISTING, c.var.cartOwner, c.req.raw);
	})
	.post("/items", primaryDatabase, identifyCartOwner, limitGuestCartAdds, zValidator("json", itemBody), async (c) => {
		const owner = c.var.cartOwner ?? newGuestCart();
		const { listingId } = c.req.valid("json");
		await addToCart(c.var.db, c.env.CART, c.env.LISTING, owner, listingId);
		if (owner.kind === CartOwnerKind.Guest) {
			await rememberGuest(c, owner.guestId);
		}
		inBackground(c, (db) => recordListingEvent(db, FunnelEvent.AddToCart, listingId, new Date()));
		return c.json({ cart: await cartResponse(c, owner) }, 201);
	})
	.delete("/items/:listingId", primaryDatabase, identifyCartOwner, zValidator("param", itemParam), async (c) => {
		const owner = c.var.cartOwner;
		if (owner) {
			await removeFromCart(c.env.CART, c.env.LISTING, owner, c.req.valid("param").listingId);
		}
		return c.json({ cart: await cartResponse(c, owner) });
	})
	.post("/merge", primaryDatabase, requireUser, async (c) => {
		const guestId = await readGuestId(c);
		const merged =
			guestId === null
				? NOTHING_MERGED
				: await mergeGuestCart(c.var.db, c.env.CART, c.env.LISTING, c.var.user.id, guestId);
		if (guestId !== null) {
			forgetGuest(c);
		}
		return c.json({ cart: await cartResponse(c, userCart(c.var.user.id)), merged });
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
