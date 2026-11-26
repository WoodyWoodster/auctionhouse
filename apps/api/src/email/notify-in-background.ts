import type { Context } from "hono";
import type { AppEnv } from "../context";
import type { Mailer } from "../use-cases/ports";
import { createCloudflareMailer } from "./cloudflare-mailer";

export function notifyInBackground(c: Context<AppEnv>, send: (mailer: Mailer) => Promise<void>): void {
	const mailer = createCloudflareMailer(c.env);
	if (mailer) {
		c.executionCtx.waitUntil(send(mailer));
	}
}
