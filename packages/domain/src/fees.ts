import type { Region } from "./marketplace";

const BASIS_POINTS_PER_WHOLE = 10_000;

export interface FeeRule {
	readonly rateBasisPoints: number;
	readonly minimumMinorUnits: number;
}

export interface ScopedFeeRule extends FeeRule {
	readonly region: Region | null;
	readonly verticalId: string | null;
}

export interface FeeScope {
	readonly region: Region;
	readonly verticalId: string;
}

export interface FeeLine {
	readonly grossMinorUnits: number;
	readonly rule: FeeRule;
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

function specificity(rule: ScopedFeeRule): number {
	return (rule.verticalId === null ? 0 : 2) + (rule.region === null ? 0 : 1);
}

export function resolveFeeRule<Rule extends ScopedFeeRule>(rules: readonly Rule[], scope: FeeScope): Rule | undefined {
	return rules
		.filter(
			(rule) =>
				(rule.region === null || rule.region === scope.region) &&
				(rule.verticalId === null || rule.verticalId === scope.verticalId),
		)
		.sort((a, b) => specificity(b) - specificity(a))[0];
}

export function splitSubOrder(lines: readonly FeeLine[]): SubOrderSplit {
	let gross = 0;
	let percentage = 0;
	let minimum = 0;
	for (const line of lines) {
		assertMinorUnits(line.grossMinorUnits, "grossMinorUnits");
		assertMinorUnits(line.rule.rateBasisPoints, "rateBasisPoints");
		assertMinorUnits(line.rule.minimumMinorUnits, "minimumMinorUnits");
		gross += line.grossMinorUnits;
		percentage += line.grossMinorUnits * line.rule.rateBasisPoints;
		minimum = Math.max(minimum, line.rule.minimumMinorUnits);
	}
	const commissionMinorUnits = Math.min(gross, Math.max(Math.round(percentage / BASIS_POINTS_PER_WHOLE), minimum));

	return {
		commissionMinorUnits,
		sellerTransferMinorUnits: gross - commissionMinorUnits,
	};
}
