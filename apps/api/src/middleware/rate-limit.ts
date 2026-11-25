import { createMiddleware } from "hono/factory";

const CLIENT_IP_HEADER = "cf-connecting-ip";
const UNKNOWN_CLIENT = "unknown";
const WRITE_METHOD = "POST";

type Limiters = Pick<Env, "AUTH_RATE_LIMIT" | "AGENT_RATE_LIMIT" | "MESSAGE_RATE_LIMIT">;

function limitByClient(select: (env: Limiters) => RateLimit, applies: (method: string) => boolean) {
	return createMiddleware<{ Bindings: Limiters }>(async (c, next) => {
		if (!applies(c.req.method)) {
			return next();
		}
		const client = c.req.header(CLIENT_IP_HEADER) ?? UNKNOWN_CLIENT;
		const { success } = await select(c.env).limit({ key: client });
		if (!success) {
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
