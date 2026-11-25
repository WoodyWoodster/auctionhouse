import { describe, expect, it } from "vitest";
import { type FeeRule, splitSubOrder } from "./fees";

const launchRule: FeeRule = { rateBasisPoints: 700, minimumMinorUnits: 50 };

describe("splitSubOrder", () => {
	it("takes the percentage of items plus shipping", () => {
		const split = splitSubOrder({ itemsMinorUnits: 4500, shippingMinorUnits: 500 }, launchRule);
		expect(split).toEqual({ commissionMinorUnits: 350, sellerTransferMinorUnits: 4650 });
	});

	it("applies the minimum on cheap orders", () => {
		const split = splitSubOrder({ itemsMinorUnits: 500, shippingMinorUnits: 0 }, launchRule);
		expect(split).toEqual({ commissionMinorUnits: 50, sellerTransferMinorUnits: 450 });
	});

	it("never takes more than the order is worth", () => {
		const split = splitSubOrder({ itemsMinorUnits: 30, shippingMinorUnits: 0 }, launchRule);
		expect(split).toEqual({ commissionMinorUnits: 30, sellerTransferMinorUnits: 0 });
	});

	it("always splits the gross exactly", () => {
		for (const items of [1, 99, 101, 1234, 99_999, 1_000_001]) {
			const split = splitSubOrder({ itemsMinorUnits: items, shippingMinorUnits: 333 }, launchRule);
			expect(split.commissionMinorUnits + split.sellerTransferMinorUnits).toBe(items + 333);
		}
	});

	it("rejects fractional or negative amounts", () => {
		expect(() => splitSubOrder({ itemsMinorUnits: 10.5, shippingMinorUnits: 0 }, launchRule)).toThrow(RangeError);
		expect(() => splitSubOrder({ itemsMinorUnits: -1, shippingMinorUnits: 0 }, launchRule)).toThrow(RangeError);
	});
});
