import { type Database, findListingsByIds } from "@auctionhouse/db";
import { ListingStatus, MAX_CART_LINES } from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";

const CART_LINK_PATH = "/cart/add";
export const CART_LINK_LISTING_PARAM = "listing";

export async function buildCartLink(db: Database, listingIds: readonly string[], baseUrl: string): Promise<string> {
	const unique = [...new Set(listingIds)];
	if (unique.length === 0) {
		throw new UseCaseError(UseCaseErrorCode.CartEmpty);
	}
	if (unique.length > MAX_CART_LINES) {
		throw new UseCaseError(UseCaseErrorCode.CartFull);
	}
	const active = (await findListingsByIds(db, unique)).filter((listing) => listing.status === ListingStatus.Active);
	if (active.length !== unique.length) {
		throw new UseCaseError(UseCaseErrorCode.ListingUnavailable);
	}
	const url = new URL(CART_LINK_PATH, baseUrl);
	for (const listingId of unique) {
		url.searchParams.append(CART_LINK_LISTING_PARAM, listingId);
	}
	return url.toString();
}
