const BASIS_POINTS_PER_WHOLE = 10_000;

export interface FeeRule {
	readonly rateBasisPoints: number;
	readonly minimumMinorUnits: number;
}

export interface SubOrderAmounts {
	readonly itemsMinorUnits: number;
	readonly shippingMinorUnits: number;
}

export interface SubOrderSplit {
	readonly commissionMinorUnits: number;
	readonly sellerTransferMinorUnits: number;
}

function assertMinorUnits(value: number, label: string): void {
	if (!Number.isSafeInteger(value) || value < 0) {
		throw new RangeError(`${label} must be a non-negative integer of minor units`);
	}
}

export function splitSubOrder(amounts: SubOrderAmounts, rule: FeeRule): SubOrderSplit {
	assertMinorUnits(amounts.itemsMinorUnits, "itemsMinorUnits");
	assertMinorUnits(amounts.shippingMinorUnits, "shippingMinorUnits");
	assertMinorUnits(rule.rateBasisPoints, "rateBasisPoints");
	assertMinorUnits(rule.minimumMinorUnits, "minimumMinorUnits");

	const gross = amounts.itemsMinorUnits + amounts.shippingMinorUnits;
	const percentage = Math.round((gross * rule.rateBasisPoints) / BASIS_POINTS_PER_WHOLE);
	const commissionMinorUnits = Math.min(gross, Math.max(percentage, rule.minimumMinorUnits));

	return {
		commissionMinorUnits,
		sellerTransferMinorUnits: gross - commissionMinorUnits,
	};
}

export const LAUNCH_FEE_RULE: FeeRule = { rateBasisPoints: 700, minimumMinorUnits: 50 };
