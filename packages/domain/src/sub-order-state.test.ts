import { describe, expect, it } from "vitest";
import { SubOrderStatus } from "./marketplace";
import { assertTransition, canTransition } from "./sub-order-state";

describe("sub-order transitions", () => {
	it("follows the paid, shipped, delivered, paid-out path", () => {
		const path = [
			SubOrderStatus.Pending,
			SubOrderStatus.Paid,
			SubOrderStatus.Shipped,
			SubOrderStatus.Delivered,
			SubOrderStatus.PaidOut,
		];
		for (let i = 0; i < path.length - 1; i++) {
			const from = path[i];
			const to = path[i + 1];
			if (!from || !to) throw new Error("path is incomplete");
			expect(canTransition(from, to)).toBe(true);
		}
	});

	it("cannot pay out before delivery", () => {
		expect(canTransition(SubOrderStatus.Paid, SubOrderStatus.PaidOut)).toBe(false);
		expect(canTransition(SubOrderStatus.Shipped, SubOrderStatus.PaidOut)).toBe(false);
	});

	it("allows a refund at any point after payment, including after payout", () => {
		for (const from of [SubOrderStatus.Paid, SubOrderStatus.Shipped, SubOrderStatus.Delivered, SubOrderStatus.PaidOut]) {
			expect(canTransition(from, SubOrderStatus.Refunded)).toBe(true);
		}
	});

	it("treats refunded and cancelled as final", () => {
		for (const to of Object.values(SubOrderStatus)) {
			expect(canTransition(SubOrderStatus.Refunded, to)).toBe(false);
			expect(canTransition(SubOrderStatus.Cancelled, to)).toBe(false);
		}
	});

	it("throws on an illegal move", () => {
		expect(() => assertTransition(SubOrderStatus.Pending, SubOrderStatus.Shipped)).toThrow();
	});
});
