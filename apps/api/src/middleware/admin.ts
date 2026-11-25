import { createMiddleware } from "hono/factory";
import type { AppEnv } from "../context";

const ID_SEPARATOR = ",";

export const requireAdmin = createMiddleware<AppEnv>(async (c, next) => {
	const adminIds = c.env.ADMIN_USER_IDS.split(ID_SEPARATOR)
		.map((id) => id.trim())
		.filter((id) => id.length > 0);
	if (!adminIds.includes(c.var.user.id)) {
		return c.json({ error: "not_found" }, 404);
	}
	return next();
});
