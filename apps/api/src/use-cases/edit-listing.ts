import {
	type Database,
	findListingById,
	findSellerByUserId,
	updateListingDetails,
} from "@auctionhouse/db";
import { ListingStatus } from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";

export interface EditListingInput {
	readonly userId: string;
	readonly listingId: string;
	readonly title: string;
	readonly description: string;
	readonly priceMinorUnits: number;
	readonly quantity?: number | undefined;
}

export interface ListingEdit {
	readonly needsScreening: boolean;
}

function isEditable(status: ListingStatus): boolean {
	return status === ListingStatus.Draft || status === ListingStatus.Active;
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
	if (!isEditable(before.status)) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotOnSale);
	}
	const isOnSale = before.status === ListingStatus.Active;
	if (isOnSale && input.quantity !== undefined) {
		const restocked = await stock.get(stock.idFromName(before.id)).restock(input.quantity);
		if (restocked === null) {
			throw new UseCaseError(UseCaseErrorCode.StockReserved);
		}
	}
	const saved = await updateListingDetails(db, before.id, {
		title: input.title,
		description: input.description,
		priceMinorUnits: input.priceMinorUnits,
		quantity: input.quantity,
	});
	if (!saved) {
		throw new UseCaseError(UseCaseErrorCode.ListingNotOnSale);
	}
	const textChanged = before.title !== input.title || before.description !== input.description;
	return { needsScreening: isOnSale && textChanged };
}
