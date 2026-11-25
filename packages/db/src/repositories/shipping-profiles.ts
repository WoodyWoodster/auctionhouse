import { ListingStatus } from "@auctionhouse/domain";
import { and, asc, eq, inArray } from "drizzle-orm";
import type { Database } from "../client";
import { listing, shippingProfile } from "../schema";

export type ShippingProfile = typeof shippingProfile.$inferSelect;

const REPRICED_STATUSES = [ListingStatus.Draft, ListingStatus.Active];

export async function listShippingProfiles(db: Database, sellerId: string): Promise<ShippingProfile[]> {
	return db
		.select()
		.from(shippingProfile)
		.where(eq(shippingProfile.sellerId, sellerId))
		.orderBy(asc(shippingProfile.name));
}

export async function findShippingProfile(
	db: Database,
	sellerId: string,
	profileId: string,
): Promise<ShippingProfile | undefined> {
	const rows = await db
		.select()
		.from(shippingProfile)
		.where(and(eq(shippingProfile.id, profileId), eq(shippingProfile.sellerId, sellerId)))
		.limit(1);
	return rows[0];
}

export async function insertShippingProfile(
	db: Database,
	input: { readonly sellerId: string; readonly name: string; readonly priceMinorUnits: number },
): Promise<ShippingProfile | undefined> {
	const rows = await db
		.insert(shippingProfile)
		.values(input)
		.onConflictDoNothing({ target: [shippingProfile.sellerId, shippingProfile.name] })
		.returning();
	return rows[0];
}

export async function repriceShippingProfile(
	db: Database,
	input: { readonly sellerId: string; readonly profileId: string; readonly priceMinorUnits: number },
): Promise<ShippingProfile | undefined> {
	return db.transaction(async (tx) => {
		const rows = await tx
			.update(shippingProfile)
			.set({ priceMinorUnits: input.priceMinorUnits })
			.where(and(eq(shippingProfile.id, input.profileId), eq(shippingProfile.sellerId, input.sellerId)))
			.returning();
		const profile = rows[0];
		if (!profile) {
			return undefined;
		}
		await tx
			.update(listing)
			.set({ shippingMinorUnits: input.priceMinorUnits })
			.where(and(eq(listing.shippingProfileId, profile.id), inArray(listing.status, REPRICED_STATUSES)));
		return profile;
	});
}
