import { createMiddleware } from "hono/factory";
import type { AppEnv } from "../context";

const ID_SEPARATOR = ",";

export function isAdmin(env: Pick<Env, "ADMIN_USER_IDS">, userId: string): boolean {
	return env.ADMIN_USER_IDS.split(ID_SEPARATOR)
		.map((id) => id.trim())
		.filter((id) => id.length > 0)
		.includes(userId);
}

export const requireAdmin = createMiddleware<AppEnv>(async (c, next) => {
	if (!isAdmin(c.env, c.var.user.id)) {
		return c.json({ error: "not_found" }, 404);
	}
	return next();
});
