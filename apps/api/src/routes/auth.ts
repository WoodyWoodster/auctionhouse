import { withDatabase } from "@auctionhouse/db";
import { Hono } from "hono";
import { createAuth } from "../auth";
import { limitAuthAttempts } from "../middleware/rate-limit";

export const authRoutes = new Hono<{ Bindings: Env }>()
	.use("/*", limitAuthAttempts)
	.on(["GET", "POST"], "/*", (c) =>
		withDatabase(c.env.DB.connectionString, (db) => createAuth(c.env, db).handler(c.req.raw)),
	);
