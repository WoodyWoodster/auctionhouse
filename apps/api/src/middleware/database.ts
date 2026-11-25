import { connectDatabase } from "@auctionhouse/db";
import { createMiddleware } from "hono/factory";
import type { AppEnv } from "../context";

export function database(select: (env: Env) => Hyperdrive) {
	return createMiddleware<AppEnv>(async (c, next) => {
		c.set("db", await connectDatabase(select(c.env).connectionString));
		await next();
	});
}

export const primaryDatabase = database((env) => env.DB);
export const readDatabase = database((env) => env.DB_READ);
