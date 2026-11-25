import { CommitOutcome, HoldOutcome } from "@auctionhouse/domain";
import { env, runInDurableObject } from "cloudflare:test";
import { describe, expect, it, vi } from "vitest";

const TTL_MS = 60_000;

function listing(name: string) {
	return env.LISTING.get(env.LISTING.idFromName(name));
}

describe("ListingDO", () => {
	it("lets exactly one of many concurrent buyers hold a one-of-a-kind item", async () => {
		const stub = listing("concurrent");
		await stub.setQuantity(1);

		const results = await Promise.all(
			Array.from({ length: 50 }, (_, i) =>
				stub.hold({ holdId: `hold-${i}`, cartId: `cart-${i}`, quantity: 1, ttlMs: TTL_MS }),
			),
		);

		expect(results.filter((r) => r.outcome === HoldOutcome.Held)).toHaveLength(1);
		expect(results.filter((r) => r.outcome === HoldOutcome.Unavailable)).toHaveLength(49);
		expect(await stub.status()).toEqual({ quantity: 1, held: 1, available: 0 });
	});

	it("treats a retried hold as the same hold", async () => {
		const stub = listing("idempotent");
		await stub.setQuantity(2);
		const request = { holdId: "order-1:listing", cartId: "cart-1", quantity: 1, ttlMs: TTL_MS };

		await stub.hold(request);
		const retry = await stub.hold(request);

		expect(retry.outcome).toBe(HoldOutcome.Held);
		expect(await stub.status()).toEqual({ quantity: 2, held: 1, available: 1 });
	});

	it("sells the item on commit and refuses later buyers", async () => {
		const stub = listing("commit");
		await stub.setQuantity(1);
		await stub.hold({ holdId: "h1", cartId: "c1", quantity: 1, ttlMs: TTL_MS });

		expect(await stub.commit("h1")).toBe(CommitOutcome.Committed);
		expect(await stub.commit("h1")).toBe(CommitOutcome.Committed);
		expect(await stub.status()).toEqual({ quantity: 0, held: 0, available: 0 });

		const late = await stub.hold({ holdId: "h2", cartId: "c2", quantity: 1, ttlMs: TTL_MS });
		expect(late.outcome).toBe(HoldOutcome.Unavailable);
	});

	it("frees the item when a hold is released", async () => {
		const stub = listing("release");
		await stub.setQuantity(1);
		await stub.hold({ holdId: "h1", cartId: "c1", quantity: 1, ttlMs: TTL_MS });

		await stub.release("h1");

		expect(await stub.commit("h1")).toBe(CommitOutcome.NotFound);
		const next = await stub.hold({ holdId: "h2", cartId: "c2", quantity: 1, ttlMs: TTL_MS });
		expect(next.outcome).toBe(HoldOutcome.Held);
	});

	it("releases an expired hold from its alarm", async () => {
		const stub = listing("expiry");
		await stub.setQuantity(1);
		await stub.hold({ holdId: "h1", cartId: "c1", quantity: 1, ttlMs: 1 });

		await vi.waitFor(async () => {
			const remaining = await runInDurableObject(stub, (_instance, state) =>
				state.storage.sql.exec("SELECT id FROM holds").toArray().length,
			);
			expect(remaining).toBe(0);
		});
		expect(await stub.commit("h1")).toBe(CommitOutcome.NotFound);
		expect(await stub.status()).toEqual({ quantity: 1, held: 0, available: 1 });
	});
});
