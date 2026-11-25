import { createMiddleware } from "hono/factory";
import { createAuth } from "../auth";
import type { AppEnv } from "../context";

export const requireUser = createMiddleware<AppEnv>(async (c, next) => {
	const session = await createAuth(c.env, c.var.db).api.getSession({ headers: c.req.raw.headers });
	if (!session) {
		return c.json({ error: "not_signed_in" }, 401);
	}
	c.set("user", { id: session.user.id, name: session.user.name, email: session.user.email });
	return next();
});
