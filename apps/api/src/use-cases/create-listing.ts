import { type Database, findSellerByUserId, insertDraftListing, type Listing } from "@auctionhouse/db";
import { Currency, type ListingCondition } from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";

export interface CreateListingInput {
	readonly userId: string;
	readonly title: string;
	readonly description: string;
	readonly condition: ListingCondition;
	readonly priceMinorUnits: number;
	readonly shippingMinorUnits: number;
	readonly quantity: number;
}

export async function createListing(db: Database, input: CreateListingInput): Promise<Listing> {
	const seller = await findSellerByUserId(db, input.userId);
	if (!seller) {
		throw new UseCaseError(UseCaseErrorCode.SellerRequired);
	}
	const { userId: _userId, ...fields } = input;
	return insertDraftListing(db, { ...fields, sellerId: seller.id, currency: Currency.USD });
}
