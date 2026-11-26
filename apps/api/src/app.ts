import { Hono } from "hono";
import type { AppEnv } from "./context";
import { agentRoutes } from "./routes/agents";
import { authRoutes } from "./routes/auth";
import { cartRoutes } from "./routes/cart";
import { catalogueRoutes } from "./routes/catalogue";
import { checkoutRoutes } from "./routes/checkout";
import { easyPostWebhook } from "./routes/easypost-webhook";
import { fulfilmentRoutes } from "./routes/fulfilment";
import { imageRoutes } from "./routes/images";
import { listingRoutes } from "./routes/listings";
import { sellerRoutes } from "./routes/sellers";
import { stripeWebhook } from "./routes/stripe-webhook";
import { suspensionRoutes } from "./routes/suspensions";
import { trustRoutes } from "./routes/trust";
import { UseCaseError } from "./use-cases/errors";

export const app = new Hono<AppEnv>()
	.onError((error, c) => {
		if (error instanceof UseCaseError) {
			return c.json({ error: error.code, ...(error.details ? { details: error.details } : {}) }, error.status);
		}
		console.error(JSON.stringify({ message: "unhandled_error", error: String(error), path: c.req.path }));
		return c.json({ error: "internal_error" }, 500);
	})
	.get("/api/health", (c) => c.json({ ok: true }))
	.route("/api/auth", authRoutes)
	.route("/api/sellers", sellerRoutes)
	.route("/api/listings", listingRoutes)
	.route("/api/images", imageRoutes)
	.route("/api/cart", cartRoutes)
	.route("/api/webhooks/stripe", stripeWebhook)
	.route("/api/webhooks/easypost", easyPostWebhook)
	.route("/api", agentRoutes)
	.route("/api", catalogueRoutes)
	.route("/api", trustRoutes)
	.route("/api", suspensionRoutes)
	.route("/api", checkoutRoutes)
	.route("/api", fulfilmentRoutes);

export type AppType = typeof app;
