import { type Database, insertSeller, type Seller } from "@auctionhouse/db";
import { Region, type TraderStatus } from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";

export interface RegisterSellerInput {
	readonly userId: string;
	readonly displayName: string;
	readonly traderStatus: TraderStatus;
}

export async function registerSeller(db: Database, input: RegisterSellerInput): Promise<Seller> {
	const created = await insertSeller(db, { ...input, region: Region.US });
	if (!created) {
		throw new UseCaseError(UseCaseErrorCode.SellerExists);
	}
	return created;
}
