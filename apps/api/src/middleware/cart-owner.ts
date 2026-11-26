import { GUEST_CART_TTL_MS } from "@auctionhouse/domain";
import type { Context } from "hono";
import { deleteCookie, getSignedCookie, setSignedCookie } from "hono/cookie";
import { createMiddleware } from "hono/factory";
import { z } from "zod";
import type { AppEnv } from "../context";
import { returningGuestCart, userCart } from "../use-cases/cart-owner";
import { findSessionUser, refuseSuspended } from "./session";

export const GUEST_CART_COOKIE = "krimsy_guest_cart";

const SIGNING_PURPOSE = "guest-cart";
const SECURE_PROTOCOL = "https:";
const MS_PER_SECOND = 1000;
const HOST_ONLY = { path: "/", secure: true, prefix: "host" } as const;
const LOCAL_DEVELOPMENT = { path: "/", secure: false } as const;
const guestIdShape = z.uuid();

type CookieEnv = Pick<Env, "BETTER_AUTH_SECRET" | "BETTER_AUTH_URL">;

function isSecureOrigin(env: CookieEnv): boolean {
	return new URL(env.BETTER_AUTH_URL).protocol === SECURE_PROTOCOL;
}

function cookieScope(env: CookieEnv) {
	return isSecureOrigin(env) ? HOST_ONLY : LOCAL_DEVELOPMENT;
}

function signingSecret(env: CookieEnv): string {
	return `${SIGNING_PURPOSE}:${env.BETTER_AUTH_SECRET}`;
}

export async function readGuestId(c: Context<AppEnv>): Promise<string | null> {
	const prefix = isSecureOrigin(c.env) ? HOST_ONLY.prefix : undefined;
	const guestId = guestIdShape.safeParse(await getSignedCookie(c, signingSecret(c.env), GUEST_CART_COOKIE, prefix));
	return guestId.success ? guestId.data : null;
}

export async function rememberGuest(c: Context<AppEnv>, guestId: string): Promise<void> {
	await setSignedCookie(c, GUEST_CART_COOKIE, guestId, signingSecret(c.env), {
		...cookieScope(c.env),
		httpOnly: true,
		sameSite: "Lax",
		maxAge: GUEST_CART_TTL_MS / MS_PER_SECOND,
	});
}

export function forgetGuest(c: Context<AppEnv>): void {
	deleteCookie(c, GUEST_CART_COOKIE, cookieScope(c.env));
}

export const identifyCartOwner = createMiddleware<AppEnv>(async (c, next) => {
	const user = await findSessionUser(c);
	if (user) {
		await refuseSuspended(c, user.id);
		c.set("cartOwner", userCart(user.id));
		return next();
	}
	const guestId = await readGuestId(c);
	c.set("cartOwner", guestId === null ? null : returningGuestCart(guestId));
	return next();
});
