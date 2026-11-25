import { createMiddleware } from "hono/factory";

const CLIENT_IP_HEADER = "cf-connecting-ip";
const UNKNOWN_CLIENT = "unknown";
const WRITE_METHOD = "POST";

export const limitAuthAttempts = createMiddleware<{ Bindings: Pick<Env, "AUTH_RATE_LIMIT"> }>(async (c, next) => {
	if (c.req.method !== WRITE_METHOD) {
		return next();
	}
	const client = c.req.header(CLIENT_IP_HEADER) ?? UNKNOWN_CLIENT;
	const { success } = await c.env.AUTH_RATE_LIMIT.limit({ key: `${client}:${c.req.path}` });
	if (!success) {
		return c.json({ error: "too_many_attempts" }, 429);
	}
	return next();
});
