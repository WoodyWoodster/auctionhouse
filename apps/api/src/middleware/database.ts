import { type Database, openDatabase, withDatabase } from "@auctionhouse/db";
import { createMiddleware } from "hono/factory";
import type { AppEnv } from "../context";

export function database(select: (env: Env) => Hyperdrive) {
	return createMiddleware<AppEnv>(async (c, next) => {
		const connection = await openDatabase(select(c.env).connectionString);
		c.set("db", connection.db);
		try {
			await next();
		} finally {
			c.executionCtx.waitUntil(connection.close());
		}
	});
}

export const primaryDatabase = database((env) => env.DB);
export const readDatabase = database((env) => env.DB_READ);

interface BackgroundContext {
	readonly env: Pick<Env, "DB">;
	readonly executionCtx: { waitUntil(promise: Promise<unknown>): void };
	readonly req: { readonly path: string };
}

export function inBackground(c: BackgroundContext, work: (db: Database) => Promise<unknown>): void {
	c.executionCtx.waitUntil(
		withDatabase(c.env.DB.connectionString, work).catch((error: unknown) => {
			console.error(JSON.stringify({ message: "background_work_failed", path: c.req.path, error: String(error) }));
		}),
	);
}
