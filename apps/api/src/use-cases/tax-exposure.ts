import { type Database, listTaxThresholds, sumSalesByJurisdiction } from "@auctionhouse/db";
import { assessTaxExposure, TAX_EXPOSURE_WINDOW_DAYS, type TaxExposure } from "@auctionhouse/domain";

const MS_PER_DAY = 86_400_000;

export async function reviewTaxExposure(db: Database, now: Date): Promise<TaxExposure[]> {
	const since = new Date(now.getTime() - TAX_EXPOSURE_WINDOW_DAYS * MS_PER_DAY);
	const [limits, totals] = await Promise.all([listTaxThresholds(db), sumSalesByJurisdiction(db, since)]);
	return assessTaxExposure(limits, totals);
}
