import { describe, expect, it } from "vitest";
import { SubOrderStatus } from "./marketplace";
import { assertTransition, canTransition } from "./sub-order-state";

describe("sub-order transitions", () => {
	it("follows the paid, shipped, delivered, paying-out, paid-out path", () => {
		const path = [
			SubOrderStatus.Pending,
			SubOrderStatus.Paid,
			SubOrderStatus.Shipped,
			SubOrderStatus.Delivered,
			SubOrderStatus.PayingOut,
			SubOrderStatus.PaidOut,
		];
		for (let i = 0; i < path.length - 1; i++) {
			const from = path[i];
			const to = path[i + 1];
			if (!from || !to) throw new Error("path is incomplete");
			expect(canTransition(from, to)).toBe(true);
		}
	});

	it("cannot start paying out before delivery", () => {
		expect(canTransition(SubOrderStatus.Paid, SubOrderStatus.PayingOut)).toBe(false);
		expect(canTransition(SubOrderStatus.Shipped, SubOrderStatus.PayingOut)).toBe(false);
		expect(canTransition(SubOrderStatus.Delivered, SubOrderStatus.PaidOut)).toBe(false);
	});

	it("lets a refund be claimed at any settled point after payment, including after payout", () => {
		for (const from of [SubOrderStatus.Paid, SubOrderStatus.Shipped, SubOrderStatus.Delivered, SubOrderStatus.PaidOut]) {
			expect(canTransition(from, SubOrderStatus.Refunding)).toBe(true);
		}
	});

	it("never lets a refund and a payout be in progress together", () => {
		expect(canTransition(SubOrderStatus.PayingOut, SubOrderStatus.Refunding)).toBe(false);
		expect(canTransition(SubOrderStatus.Refunding, SubOrderStatus.PayingOut)).toBe(false);
		expect(canTransition(SubOrderStatus.Refunding, SubOrderStatus.PaidOut)).toBe(false);
	});

	it("never returns from paying out to delivered, because the transfer may already exist", () => {
		expect(canTransition(SubOrderStatus.PayingOut, SubOrderStatus.Delivered)).toBe(false);
	});

	it("only reaches refunded through refunding", () => {
		for (const from of Object.values(SubOrderStatus)) {
			expect(canTransition(from, SubOrderStatus.Refunded)).toBe(from === SubOrderStatus.Refunding);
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
