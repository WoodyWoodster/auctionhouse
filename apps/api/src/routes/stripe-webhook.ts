import { Hono } from "hono";
import Stripe from "stripe";
import { createStripe } from "../stripe/client";

const SIGNATURE_HEADER = "stripe-signature";

export const stripeWebhook = new Hono<{ Bindings: Env }>().post("/", async (c) => {
	const signature = c.req.header(SIGNATURE_HEADER);
	if (!signature) {
		return c.json({ error: "missing_signature" }, 400);
	}

	const payload = await c.req.text();
	let event: Stripe.Event;
	try {
		event = await createStripe(c.env).webhooks.constructEventAsync(payload, signature, c.env.STRIPE_WEBHOOK_SECRET);
	} catch (error) {
		if (error instanceof Stripe.errors.StripeSignatureVerificationError) {
			return c.json({ error: "invalid_signature" }, 400);
		}
		throw error;
	}

	return c.json({ received: true, id: event.id });
});
