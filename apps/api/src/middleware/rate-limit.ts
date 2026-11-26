import { createMiddleware } from "hono/factory";
import type { AppEnv } from "../context";
import { CartOwnerKind } from "../use-cases/cart-owner";

const CLIENT_IP_HEADER = "cf-connecting-ip";
const UNKNOWN_CLIENT = "unknown";
const WRITE_METHOD = "POST";

type Limiters = Pick<Env, "AUTH_RATE_LIMIT" | "AGENT_RATE_LIMIT" | "MESSAGE_RATE_LIMIT">;

async function isWithinLimit(limiter: RateLimit, clientIp: string | undefined): Promise<boolean> {
	const { success } = await limiter.limit({ key: clientIp ?? UNKNOWN_CLIENT });
	return success;
}

function limitByClient(select: (env: Limiters) => RateLimit, applies: (method: string) => boolean) {
	return createMiddleware<{ Bindings: Limiters }>(async (c, next) => {
		if (!applies(c.req.method)) {
			return next();
		}
		if (!(await isWithinLimit(select(c.env), c.req.header(CLIENT_IP_HEADER)))) {
			return c.json({ error: "too_many_attempts" }, 429);
		}
		return next();
	});
}

export const limitAuthAttempts = limitByClient(
	(env) => env.AUTH_RATE_LIMIT,
	(method) => method === WRITE_METHOD,
);

export const limitAgentRequests = limitByClient(
	(env) => env.AGENT_RATE_LIMIT,
	() => true,
);

export const limitMessages = limitByClient(
	(env) => env.MESSAGE_RATE_LIMIT,
	() => true,
);

export const limitGuestCartAdds = createMiddleware<AppEnv>(async (c, next) => {
	if (c.var.cartOwner?.kind === CartOwnerKind.User) {
		return next();
	}
	if (!(await isWithinLimit(c.env.GUEST_CART_RATE_LIMIT, c.req.header(CLIENT_IP_HEADER)))) {
		return c.json({ error: "too_many_attempts" }, 429);
	}
	return next();
});
