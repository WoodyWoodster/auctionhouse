import { Hono } from "hono";
import { createAuth } from "../auth";
import type { AppEnv } from "../context";
import { primaryDatabase } from "../middleware/database";
import { limitAuthAttempts } from "../middleware/rate-limit";

export const authRoutes = new Hono<AppEnv>()
	.use("/*", limitAuthAttempts)
	.on(["GET", "POST"], "/*", primaryDatabase, (c) => createAuth(c.env, c.var.db).handler(c.req.raw));
