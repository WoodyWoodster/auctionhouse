import {
	countListingImages,
	type Database,
	findListingById,
	findSellerByUserId,
	findVerticalById,
	setListingStatus,
} from "@auctionhouse/db";
import { ListingStatus } from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";

export async function publishListing(
	db: Database,
	listings: Env["LISTING"],
	input: { readonly userId: string; readonly listingId: string },
): Promise<void> {
	const seller = await findSellerByUserId(db, input.userId);
	if (!seller) {
		throw new UseCaseError(UseCaseErrorCode.SellerRequired);
	}
	if (!seller.transfersActive) {
		throw new UseCaseError(UseCaseErrorCode.SellerNotReady);
	}
	const listing = await findListingById(db, input.listingId);
	if (!listing || listing.sellerId !== seller.id) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotFound);
	}
	if (listing.status !== ListingStatus.Draft) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotDraft);
	}
	const vertical = await findVerticalById(db, listing.verticalId);
	if (vertical && (await countListingImages(db, listing.id)) < vertical.minPhotos) {
		throw new UseCaseError(UseCaseErrorCode.PhotosRequired, { minPhotos: vertical.minPhotos });
	}

	await listings.get(listings.idFromName(listing.id)).setQuantity(listing.quantity);
	const published = await setListingStatus(db, listing.id, ListingStatus.Draft, ListingStatus.Active);
	if (!published) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotDraft);
	}
}
