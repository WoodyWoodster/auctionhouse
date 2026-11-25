import { describe, expect, it } from "vitest";
import { type FeeRule, resolveFeeRule, type ScopedFeeRule, splitSubOrder } from "./fees";
import { Region } from "./marketplace";

const launchRule: FeeRule = { rateBasisPoints: 700, minimumMinorUnits: 50 };

describe("splitSubOrder", () => {
	it("takes the percentage of items plus shipping", () => {
		expect(splitSubOrder([{ grossMinorUnits: 5000, rule: launchRule }])).toEqual({
			commissionMinorUnits: 350,
			sellerTransferMinorUnits: 4650,
		});
	});

	it("applies the minimum on cheap orders", () => {
		expect(splitSubOrder([{ grossMinorUnits: 500, rule: launchRule }])).toEqual({
			commissionMinorUnits: 50,
			sellerTransferMinorUnits: 450,
		});
	});

	it("never takes more than the order is worth", () => {
		expect(splitSubOrder([{ grossMinorUnits: 30, rule: launchRule }])).toEqual({
			commissionMinorUnits: 30,
			sellerTransferMinorUnits: 0,
		});
	});

	it("charges each item at its own rate, rounds once and applies the highest minimum once", () => {
		const gearRule: FeeRule = { rateBasisPoints: 500, minimumMinorUnits: 100 };
		expect(
			splitSubOrder([
				{ grossMinorUnits: 3333, rule: launchRule },
				{ grossMinorUnits: 10001, rule: gearRule },
			]),
		).toEqual({ commissionMinorUnits: 733, sellerTransferMinorUnits: 12601 });
		expect(
			splitSubOrder([
				{ grossMinorUnits: 300, rule: launchRule },
				{ grossMinorUnits: 300, rule: gearRule },
			]),
		).toEqual({ commissionMinorUnits: 100, sellerTransferMinorUnits: 500 });
	});

	it("always splits the gross exactly", () => {
		for (const items of [1, 99, 101, 1234, 99_999, 1_000_001]) {
			const split = splitSubOrder([{ grossMinorUnits: items + 333, rule: launchRule }]);
			expect(split.commissionMinorUnits + split.sellerTransferMinorUnits).toBe(items + 333);
		}
	});

	it("rejects fractional or negative amounts", () => {
		expect(() => splitSubOrder([{ grossMinorUnits: 10.5, rule: launchRule }])).toThrow(RangeError);
		expect(() => splitSubOrder([{ grossMinorUnits: -1, rule: launchRule }])).toThrow(RangeError);
	});
});

describe("resolveFeeRule", () => {
	const everywhere: ScopedFeeRule = { region: null, verticalId: null, rateBasisPoints: 700, minimumMinorUnits: 50 };
	const uk: ScopedFeeRule = { region: Region.UK, verticalId: null, rateBasisPoints: 600, minimumMinorUnits: 40 };
	const gear: ScopedFeeRule = { region: null, verticalId: "music-gear", rateBasisPoints: 500, minimumMinorUnits: 50 };
	const ukGear: ScopedFeeRule = { region: Region.UK, verticalId: "music-gear", rateBasisPoints: 450, minimumMinorUnits: 40 };
	const rules = [everywhere, uk, gear, ukGear];

	it("prefers the rule that matches both region and niche, then niche, then region", () => {
		expect(resolveFeeRule(rules, { region: Region.UK, verticalId: "music-gear" })).toBe(ukGear);
		expect(resolveFeeRule(rules, { region: Region.US, verticalId: "music-gear" })).toBe(gear);
		expect(resolveFeeRule(rules, { region: Region.UK, verticalId: "fashion" })).toBe(uk);
		expect(resolveFeeRule(rules, { region: Region.US, verticalId: "fashion" })).toBe(everywhere);
	});

	it("finds nothing when no rule applies", () => {
		expect(resolveFeeRule([uk], { region: Region.US, verticalId: "fashion" })).toBeUndefined();
	});
});
