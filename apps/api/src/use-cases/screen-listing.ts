import { type Database, findListingById } from "@auctionhouse/db";
import { ListingStatus, ReportReason } from "@auctionhouse/domain";
import { UseCaseError } from "./errors";
import type { TextModerator } from "./ports";
import { reportListing } from "./reports";

const CATEGORY_SEPARATOR = ", ";

export const ScreeningOutcome = {
	Clear: "clear",
	Flagged: "flagged",
	Skipped: "skipped",
} as const;
export type ScreeningOutcome = (typeof ScreeningOutcome)[keyof typeof ScreeningOutcome];

export async function screenListing(
	db: Database,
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
	try {
		await reportListing(db, {
			reporterId: null,
			listingId,
			reason: ReportReason.Prohibited,
			details: `Flagged by automated screening: ${review.categories.join(CATEGORY_SEPARATOR) || "no category given"}`,
		});
	} catch (error) {
		if (!(error instanceof UseCaseError)) {
			throw error;
		}
	}
	return ScreeningOutcome.Flagged;
}
