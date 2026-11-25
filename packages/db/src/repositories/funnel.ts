import { type FunnelEvent, ListingStatus, OrderStatus } from "@auctionhouse/domain";
import { and, count, countDistinct, eq, gte, isNotNull, ne, sql, sum } from "drizzle-orm";
import type { Database } from "../client";
import { funnelDaily, listing, order, seller, user } from "../schema";

const ISO_DATE_LENGTH = 10;

function dayOf(moment: Date): string {
	return moment.toISOString().slice(0, ISO_DATE_LENGTH);
}

export async function incrementFunnelEvent(
	db: Database,
	input: { readonly event: FunnelEvent; readonly verticalId: string; readonly at: Date },
): Promise<void> {
	await db
		.insert(funnelDaily)
		.values({ day: dayOf(input.at), event: input.event, verticalId: input.verticalId, count: 1 })
		.onConflictDoUpdate({
			target: [funnelDaily.day, funnelDaily.event, funnelDaily.verticalId],
			set: { count: sql`${funnelDaily.count} + 1` },
		});
}

export async function sumFunnelEvent(db: Database, event: FunnelEvent, since: Date): Promise<number> {
	const rows = await db
		.select({ total: sum(funnelDaily.count).mapWith(Number) })
		.from(funnelDaily)
		.where(and(eq(funnelDaily.event, event), gte(funnelDaily.day, dayOf(since))));
	return rows[0]?.total ?? 0;
}

export interface FunnelTotals {
	readonly checkoutsStarted: number;
	readonly ordersPaid: number;
	readonly accountsCreated: number;
	readonly sellersRegistered: number;
	readonly sellersPayable: number;
	readonly sellersWithListing: number;
}

export async function countFunnelTotals(db: Database, since: Date): Promise<FunnelTotals> {
	const [checkouts, paid, accounts, sellers, payable, listed] = await Promise.all([
		db.select({ total: count() }).from(order).where(gte(order.createdAt, since)),
		db
			.select({ total: count() })
			.from(order)
			.where(and(eq(order.status, OrderStatus.Paid), isNotNull(order.paidAt), gte(order.paidAt, since))),
		db.select({ total: count() }).from(user).where(gte(user.createdAt, since)),
		db.select({ total: count() }).from(seller).where(gte(seller.createdAt, since)),
		db
			.select({ total: count() })
			.from(seller)
			.where(and(gte(seller.createdAt, since), eq(seller.transfersActive, true))),
		db
			.select({ total: countDistinct(listing.sellerId) })
			.from(listing)
			.innerJoin(seller, eq(seller.id, listing.sellerId))
			.where(and(gte(seller.createdAt, since), ne(listing.status, ListingStatus.Draft))),
	]);
	return {
		checkoutsStarted: checkouts[0]?.total ?? 0,
		ordersPaid: paid[0]?.total ?? 0,
		accountsCreated: accounts[0]?.total ?? 0,
		sellersRegistered: sellers[0]?.total ?? 0,
		sellersPayable: payable[0]?.total ?? 0,
		sellersWithListing: listed[0]?.total ?? 0,
	};
}
