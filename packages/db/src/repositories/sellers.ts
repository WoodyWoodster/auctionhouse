import type { Region, TraderStatus } from "@auctionhouse/domain";
import { eq, inArray } from "drizzle-orm";
import type { Database } from "../client";
import { seller } from "../schema";

export type Seller = typeof seller.$inferSelect;

export interface NewSeller {
	readonly userId: string;
	readonly displayName: string;
	readonly region: Region;
	readonly traderStatus: TraderStatus;
}

export async function findSellerByUserId(db: Database, userId: string): Promise<Seller | undefined> {
	const rows = await db.select().from(seller).where(eq(seller.userId, userId)).limit(1);
	return rows[0];
}

export async function findSellerById(db: Database, sellerId: string): Promise<Seller | undefined> {
	const rows = await db.select().from(seller).where(eq(seller.id, sellerId)).limit(1);
	return rows[0];
}

export async function insertSeller(db: Database, input: NewSeller): Promise<Seller | undefined> {
	const rows = await db.insert(seller).values(input).onConflictDoNothing({ target: seller.userId }).returning();
	return rows[0];
}

export async function attachStripeAccount(db: Database, sellerId: string, stripeAccountId: string): Promise<void> {
	await db.update(seller).set({ stripeAccountId }).where(eq(seller.id, sellerId));
}

export async function setTransfersActive(db: Database, stripeAccountId: string, active: boolean): Promise<void> {
	await db.update(seller).set({ transfersActive: active }).where(eq(seller.stripeAccountId, stripeAccountId));
}

export async function findSellersByIds(db: Database, sellerIds: readonly string[]): Promise<Seller[]> {
	if (sellerIds.length === 0) {
		return [];
	}
	return db
		.select()
		.from(seller)
		.where(inArray(seller.id, [...sellerIds]));
}
