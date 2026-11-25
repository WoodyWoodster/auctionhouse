import { Hono } from "hono";
import { authRoutes } from "./routes/auth";
import { stripeWebhook } from "./routes/stripe-webhook";
import { checkDatabase } from "./use-cases/check-database";

export { ListingDO } from "./durable-objects/listing-do";

const app = new Hono<{ Bindings: Env }>()
	.get("/api/health", (c) => c.json({ ok: true }))
	.get("/api/health/database", async (c) => c.json(await checkDatabase(c.env)))
	.route("/api/auth", authRoutes)
	.route("/api/webhooks/stripe", stripeWebhook);

export type AppType = typeof app;

export default app;
