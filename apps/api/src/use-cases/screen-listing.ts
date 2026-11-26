import {
	type Database,
	findListingById,
	insertListingRestriction,
	removeListing,
	wasClearedByStaff,
} from "@auctionhouse/db";
import { ListingStatus, ReportReason } from "@auctionhouse/domain";
import { UseCaseError } from "./errors";
import type { TextModerator } from "./ports";
import { reportListing } from "./reports";

const CATEGORY_SEPARATOR = ", ";
const NO_CATEGORY = "no rule given";

export const ScreeningOutcome = {
	Clear: "clear",
	Flagged: "flagged",
	Removed: "removed",
	Skipped: "skipped",
} as const;
export type ScreeningOutcome = (typeof ScreeningOutcome)[keyof typeof ScreeningOutcome];

export async function screenListing(
	db: Database,
	stock: Env["LISTING"],
	moderator: TextModerator,
	listingId: string,
): Promise<ScreeningOutcome> {
	const listing = await findListingById(db, listingId);
	if (!listing || listing.status !== ListingStatus.Active) {
		return ScreeningOutcome.Skipped;
	}
	const review = await moderator.review(`${listing.title}\n\n${listing.description}`);
	if (!review.flagged) {
		return ScreeningOutcome.Clear;
	}
	const rules = review.categories.join(CATEGORY_SEPARATOR) || NO_CATEGORY;
	let reportId: string | null = null;
	try {
		const report = await reportListing(db, {
			reporterId: null,
			listingId,
			reason: ReportReason.Prohibited,
			details: `Flagged by automated screening: ${rules}`,
		});
		reportId = report.id;
	} catch (error) {
		if (!(error instanceof UseCaseError)) {
			throw error;
		}
	}
	if ((await wasClearedByStaff(db, listingId)) || !(await removeListing(db, listingId))) {
		return ScreeningOutcome.Flagged;
	}
	await stock.get(stock.idFromName(listingId)).setQuantity(0);
	await insertListingRestriction(db, {
		listingId,
		reportId,
		statementOfReasons: `Taken off sale automatically while our team reviews it. Our screening matched it to this rule: ${rules}.`,
		createdBy: null,
	});
	return ScreeningOutcome.Removed;
}
