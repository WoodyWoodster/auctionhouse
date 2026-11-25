export const TAX_EXPOSURE_WINDOW_DAYS = 365;
export const TAX_EXPOSURE_ALERT_SHARE = 0.8;

export interface TaxLimit {
	readonly country: string;
	readonly state: string | null;
	readonly salesMinorUnits: number | null;
	readonly transactionCount: number | null;
}

export interface JurisdictionTotals {
	readonly country: string;
	readonly state: string | null;
	readonly orderCount: number;
	readonly salesMinorUnits: number;
}

export interface TaxExposure extends JurisdictionTotals {
	readonly share: number;
	readonly nearingThreshold: boolean;
}

function limitFor(limits: readonly TaxLimit[], totals: JurisdictionTotals): TaxLimit | undefined {
	const inCountry = limits.filter((limit) => limit.country === totals.country);
	return inCountry.find((limit) => limit.state === totals.state) ?? inCountry.find((limit) => limit.state === null);
}

function shareOf(used: number, limit: number | null): number {
	return limit === null || limit <= 0 ? 0 : used / limit;
}

export function assessTaxExposure(
	limits: readonly TaxLimit[],
	totals: readonly JurisdictionTotals[],
): TaxExposure[] {
	return totals
		.flatMap((row) => {
			const limit = limitFor(limits, row);
			if (!limit) {
				return [];
			}
			const share = Math.max(
				shareOf(row.salesMinorUnits, limit.salesMinorUnits),
				shareOf(row.orderCount, limit.transactionCount),
			);
			return [{ ...row, share, nearingThreshold: share >= TAX_EXPOSURE_ALERT_SHARE }];
		})
		.sort((a, b) => b.share - a.share);
}
