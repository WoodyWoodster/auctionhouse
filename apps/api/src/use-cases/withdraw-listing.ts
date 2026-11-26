import { type Database, findListingById, findSellerByUserId, removeListing } from "@auctionhouse/db";
import { UseCaseError, UseCaseErrorCode } from "./errors";

export async function withdrawListing(
	db: Database,
	stock: Env["LISTING"],
	input: { readonly userId: string; readonly listingId: string },
): Promise<void> {
	const seller = await findSellerByUserId(db, input.userId);
	if (!seller) {
		throw new UseCaseError(UseCaseErrorCode.SellerRequired);
	}
	const listing = await findListingById(db, input.listingId);
	if (!listing || listing.sellerId !== seller.id) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotFound);
	}
	if (!(await removeListing(db, listing.id))) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotOnSale);
	}
	await stock.get(stock.idFromName(listing.id)).setQuantity(0);
}
