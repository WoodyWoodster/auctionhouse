import {
	type Database,
	findListingById,
	findSellerByUserId,
	type ListingDetails,
	updateListingDetails,
} from "@auctionhouse/db";
import { ListingStatus } from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";

export interface EditListingInput extends ListingDetails {
	readonly userId: string;
	readonly listingId: string;
}

export interface ListingEdit {
	readonly needsScreening: boolean;
}

export async function editListing(db: Database, stock: Env["LISTING"], input: EditListingInput): Promise<ListingEdit> {
	const seller = await findSellerByUserId(db, input.userId);
	if (!seller) {
		throw new UseCaseError(UseCaseErrorCode.SellerRequired);
	}
	const before = await findListingById(db, input.listingId);
	if (!before || before.sellerId !== seller.id) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotFound);
	}
	const after = await updateListingDetails(db, before.id, {
		title: input.title,
		description: input.description,
		priceMinorUnits: input.priceMinorUnits,
		quantity: input.quantity,
	});
	if (!after) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotOnSale);
	}
	const isOnSale = after.status === ListingStatus.Active;
	if (isOnSale && before.quantity !== input.quantity) {
		await stock.get(stock.idFromName(after.id)).setQuantity(input.quantity);
	}
	const textChanged = before.title !== input.title || before.description !== input.description;
	return { needsScreening: isOnSale && textChanged };
}
