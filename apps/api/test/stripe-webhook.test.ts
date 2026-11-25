import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import app from "../src/index";
import { createStripe } from "../src/stripe/client";

const WEBHOOK_PATH = "/api/webhooks/stripe";
const payload = JSON.stringify({ id: "evt_test_1", object: "event", type: "checkout.session.completed" });

function post(body: string, signature?: string) {
	return app.request(
		WEBHOOK_PATH,
		{ method: "POST", body, headers: signature ? { "stripe-signature": signature } : {} },
		env,
	);
}

describe("Stripe webhook", () => {
	it("accepts a correctly signed event", async () => {
		const signature = await createStripe(env).webhooks.generateTestHeaderStringAsync({
			payload,
			secret: env.STRIPE_WEBHOOK_SECRET,
		});

		const response = await post(payload, signature);

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ received: true, id: "evt_test_1" });
	});

	it("rejects an event signed with another secret", async () => {
		const signature = await createStripe(env).webhooks.generateTestHeaderStringAsync({
			payload,
			secret: "whsec_someone_else",
		});

		expect((await post(payload, signature)).status).toBe(400);
	});

	it("rejects a body altered after signing", async () => {
		const signature = await createStripe(env).webhooks.generateTestHeaderStringAsync({
			payload,
			secret: env.STRIPE_WEBHOOK_SECRET,
		});

		expect((await post(payload.replace("evt_test_1", "evt_test_2"), signature)).status).toBe(400);
	});

	it("rejects a request with no signature", async () => {
		expect((await post(payload)).status).toBe(400);
	});
});
