import { type Database, schema } from "@auctionhouse/db";
import { Currency, ListingCondition, ListingStatus, Region, TraderStatus } from "@auctionhouse/domain";
import { env } from "cloudflare:test";
import { CERAMICS_ROW } from "./fixtures";

export async function newUser(db: Database): Promise<string> {
	const id = crypto.randomUUID();
	await db.insert(schema.user).values({ id, name: "Test User", email: `${id}@example.com` });
	return id;
}

export async function newSeller(db: Database, displayName: string, region: Region = Region.US) {
	const userId = await newUser(db);
	const rows = await db
		.insert(schema.seller)
		.values({
			userId,
			displayName,
			region,
			traderStatus: TraderStatus.Private,
			stripeAccountId: `acct_fake_${userId}`,
			transfersActive: true,
		})
		.returning({ id: schema.seller.id });
	const seller = rows[0];
	if (!seller) throw new Error("seller was not created");
	return { userId, sellerId: seller.id };
}

export async function newListing(
	db: Database,
	sellerId: string,
	title: string,
	price: number,
	shipping: number,
	currency: Currency = Currency.USD,
) {
	const rows = await db
		.insert(schema.listing)
		.values({
			sellerId,
			title,
			description: "Test item.",
			condition: ListingCondition.Used,
			...CERAMICS_ROW,
			status: ListingStatus.Active,
			currency,
			priceMinorUnits: price,
			shippingMinorUnits: shipping,
			quantity: 1,
		})
		.returning({ id: schema.listing.id });
	const listing = rows[0];
	if (!listing) throw new Error("listing was not created");
	await env.LISTING.get(env.LISTING.idFromName(listing.id)).setQuantity(1);
	return listing.id;
}
