import type { Database } from "@auctionhouse/db";
import type { Context } from "hono";
import type { AppEnv } from "../context";
import { inBackground } from "../middleware/database";
import type { Mailer } from "../use-cases/ports";
import { createCloudflareMailer } from "./cloudflare-mailer";

export function notifyInBackground(c: Context<AppEnv>, send: (db: Database, mailer: Mailer) => Promise<void>): void {
	const mailer = createCloudflareMailer(c.env);
	if (mailer) {
		inBackground(c, (db) => send(db, mailer));
	}
}
