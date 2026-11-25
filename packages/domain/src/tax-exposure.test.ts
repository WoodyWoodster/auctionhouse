import { describe, expect, it } from "vitest";
import { assessTaxExposure, type TaxLimit } from "./tax-exposure";

const everyState: TaxLimit = { country: "US", state: null, salesMinorUnits: 100_000_00, transactionCount: 200 };
const california: TaxLimit = { country: "US", state: "CA", salesMinorUnits: 500_000_00, transactionCount: null };

describe("assessTaxExposure", () => {
	it("flags a state once sales or order count reach 80% of its limit", () => {
		const exposure = assessTaxExposure(
			[everyState],
			[
				{ country: "US", state: "WA", orderCount: 12, salesMinorUnits: 80_000_00 },
				{ country: "US", state: "OR", orderCount: 170, salesMinorUnits: 3_000_00 },
				{ country: "US", state: "ID", orderCount: 10, salesMinorUnits: 79_999_99 },
			],
		);
		expect(exposure.map((row) => [row.state, row.nearingThreshold])).toEqual([
			["OR", true],
			["WA", true],
			["ID", false],
		]);
	});

	it("uses a state's own limit over the country default and skips countries with no limit", () => {
		const exposure = assessTaxExposure(
			[everyState, california],
			[
				{ country: "US", state: "CA", orderCount: 900, salesMinorUnits: 250_000_00 },
				{ country: "GB", state: null, orderCount: 5, salesMinorUnits: 90_000_00 },
			],
		);
		expect(exposure).toEqual([
			{ country: "US", state: "CA", orderCount: 900, salesMinorUnits: 250_000_00, share: 0.5, nearingThreshold: false },
		]);
	});
});
