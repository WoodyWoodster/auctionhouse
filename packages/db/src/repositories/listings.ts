import { type Currency, type ListingCondition, ListingStatus } from "@auctionhouse/domain";
import { and, desc, eq } from "drizzle-orm";
import type { Database } from "../client";
import { listing } from "../schema";

export type Listing = typeof listing.$inferSelect;

export interface NewListing {
	readonly sellerId: string;
	readonly title: string;
	readonly description: string;
	readonly condition: ListingCondition;
	readonly currency: Currency;
	readonly priceMinorUnits: number;
	readonly shippingMinorUnits: number;
	readonly quantity: number;
}

export async function insertDraftListing(db: Database, input: NewListing): Promise<Listing> {
	const rows = await db
		.insert(listing)
		.values({ ...input, status: ListingStatus.Draft })
		.returning();
	const row = rows[0];
	if (!row) {
		throw new Error("listing insert returned no row");
	}
	return row;
}

export async function findListingById(db: Database, listingId: string): Promise<Listing | undefined> {
	const rows = await db.select().from(listing).where(eq(listing.id, listingId)).limit(1);
	return rows[0];
}

export async function listActiveListings(db: Database, limit: number): Promise<Listing[]> {
	return db
		.select()
		.from(listing)
		.where(eq(listing.status, ListingStatus.Active))
		.orderBy(desc(listing.createdAt))
		.limit(limit);
}

export async function setListingStatus(
	db: Database,
	listingId: string,
	from: ListingStatus,
	to: ListingStatus,
): Promise<boolean> {
	const rows = await db
		.update(listing)
		.set({ status: to })
		.where(and(eq(listing.id, listingId), eq(listing.status, from)))
		.returning({ id: listing.id });
	return rows.length === 1;
}

export async function setListingQuantity(db: Database, listingId: string, quantity: number): Promise<void> {
	await db.update(listing).set({ quantity }).where(eq(listing.id, listingId));
}

export async function listListingsBySeller(db: Database, sellerId: string): Promise<Listing[]> {
	return db.select().from(listing).where(eq(listing.sellerId, sellerId)).orderBy(desc(listing.createdAt));
}
