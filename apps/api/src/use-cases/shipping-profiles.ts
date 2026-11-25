import {
	type Database,
	findSellerByUserId,
	insertShippingProfile,
	listShippingProfiles,
	repriceShippingProfile,
	type Seller,
	type ShippingProfile,
} from "@auctionhouse/db";
import { UseCaseError, UseCaseErrorCode } from "./errors";

async function sellerOf(db: Database, userId: string): Promise<Seller> {
	const seller = await findSellerByUserId(db, userId);
	if (!seller) {
		throw new UseCaseError(UseCaseErrorCode.SellerRequired);
	}
	return seller;
}

export async function viewShippingProfiles(db: Database, userId: string): Promise<ShippingProfile[]> {
	const seller = await findSellerByUserId(db, userId);
	return seller ? listShippingProfiles(db, seller.id) : [];
}

export async function addShippingProfile(
	db: Database,
	input: { readonly userId: string; readonly name: string; readonly priceMinorUnits: number },
): Promise<ShippingProfile> {
	const seller = await sellerOf(db, input.userId);
	const created = await insertShippingProfile(db, {
		sellerId: seller.id,
		name: input.name,
		priceMinorUnits: input.priceMinorUnits,
	});
	if (!created) {
		throw new UseCaseError(UseCaseErrorCode.ShippingProfileExists);
	}
	return created;
}

export async function changeShippingProfilePrice(
	db: Database,
	input: { readonly userId: string; readonly profileId: string; readonly priceMinorUnits: number },
): Promise<ShippingProfile> {
	const seller = await sellerOf(db, input.userId);
	const updated = await repriceShippingProfile(db, {
		sellerId: seller.id,
		profileId: input.profileId,
		priceMinorUnits: input.priceMinorUnits,
	});
	if (!updated) {
		throw new UseCaseError(UseCaseErrorCode.ShippingProfileNotFound);
	}
	return updated;
}
