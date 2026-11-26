import { type Database, findRegionConfig, insertSeller, type Seller } from "@auctionhouse/db";
import type { Region, TraderStatus } from "@auctionhouse/domain";
import { UseCaseError, UseCaseErrorCode } from "./errors";

export interface RegisterSellerInput {
	readonly userId: string;
	readonly displayName: string;
	readonly traderStatus: TraderStatus;
	readonly region: Region;
}

export async function registerSeller(db: Database, input: RegisterSellerInput): Promise<Seller> {
	const region = await findRegionConfig(db, input.region);
	if (!region?.enabled) {
		throw new UseCaseError(UseCaseErrorCode.RegionUnavailable);
	}
	const created = await insertSeller(db, input);
	if (!created) {
		throw new UseCaseError(UseCaseErrorCode.SellerExists);
	}
	return created;
}
