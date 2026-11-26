import { describe, expect, it } from "vitest";
import Stripe from "stripe";
import { createStripeGateway } from "../src/stripe/gateway";

const TRANSFER = "tr_1";
const REVERSALS_PATH = `/v1/transfers/${TRANSFER}/reversals`;
const REQUEST = { transferId: TRANSFER, amountMinorUnits: 3534, idempotencyKey: `payout-reversal:${TRANSFER}` };

interface Answer {
	readonly status: number;
	readonly body: unknown;
}

function reversal(id: string, amount: number) {
	return { id, object: "transfer_reversal", amount, transfer: TRANSFER };
}

function listOf(...reversals: readonly unknown[]): Answer {
	return { status: 200, body: { object: "list", data: reversals, has_more: false, url: REVERSALS_PATH } };
}

function refusal(code?: string): Answer {
	return { status: 400, body: { error: { type: "invalid_request_error", code, message: "The reversal was refused." } } };
}

function gatewayAnswering(created: Answer, listed: Answer) {
	const answers: Readonly<Record<string, Answer>> = { POST: created, GET: listed };
	const httpClient = Stripe.createFetchHttpClient(async (_url, init) => {
		const answer = answers[init?.method ?? "GET"] ?? listed;
		return Response.json(answer.body, { status: answer.status });
	});
	return createStripeGateway(new Stripe("sk_test_placeholder", { httpClient, maxNetworkRetries: 0 }));
}

describe("taking a transfer back through Stripe", () => {
	it("reports the reversal Stripe made", async () => {
		const gateway = gatewayAnswering({ status: 200, body: reversal("trr_1", 3534) }, listOf());

		expect(await gateway.reverseTransfer(REQUEST)).toEqual([{ id: "trr_1", amountMinorUnits: 3534 }]);
	});

	it("reports nothing taken back when Stripe refuses because the seller's balance is too low", async () => {
		const gateway = gatewayAnswering(refusal("balance_insufficient"), listOf());

		expect(await gateway.reverseTransfer(REQUEST)).toEqual([]);
	});

	it("reports what was already taken back when the rest is refused for the seller's balance", async () => {
		const gateway = gatewayAnswering(refusal("balance_insufficient"), listOf(reversal("trr_0", 1000)));

		expect(await gateway.reverseTransfer(REQUEST)).toEqual([{ id: "trr_0", amountMinorUnits: 1000 }]);
	});

	it("reports the earlier reversal when the transfer was already taken back in full", async () => {
		const gateway = gatewayAnswering(refusal(), listOf(reversal("trr_0", 3534)));

		expect(await gateway.reverseTransfer(REQUEST)).toEqual([{ id: "trr_0", amountMinorUnits: 3534 }]);
	});

	it("fails, so the caller tries again, when Stripe refuses for any other reason", async () => {
		const gateway = gatewayAnswering(refusal("lock_timeout"), listOf(reversal("trr_0", 1000)));

		await expect(gateway.reverseTransfer(REQUEST)).rejects.toThrow("The reversal was refused.");
	});
});
