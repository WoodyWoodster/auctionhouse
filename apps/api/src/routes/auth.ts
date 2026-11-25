import { withDatabase } from "@auctionhouse/db";
import { Hono } from "hono";
import { createAuth } from "../auth";

export const authRoutes = new Hono<{ Bindings: Env }>().on(["GET", "POST"], "/*", (c) =>
	withDatabase(c.env.DB.connectionString, (db) => createAuth(c.env, db).handler(c.req.raw)),
);
