import {
	countFunnelTotals,
	type Database,
	findListingById,
	incrementFunnelEvent,
	sumFunnelEvent,
} from "@auctionhouse/db";
import { FUNNEL_WINDOW_DAYS, FunnelEvent, type FunnelReport, FunnelStage } from "@auctionhouse/domain";

const MS_PER_DAY = 86_400_000;

export async function recordListingEvent(db: Database, event: FunnelEvent, listingId: string, at: Date): Promise<void> {
	try {
		const listing = await findListingById(db, listingId);
		if (listing) {
			await incrementFunnelEvent(db, { event, verticalId: listing.verticalId, at });
		}
	} catch (error) {
		console.error(JSON.stringify({ message: "funnel_event_not_recorded", event, error: String(error) }));
	}
}

export async function reviewFunnel(db: Database, now: Date): Promise<FunnelReport> {
	const since = new Date(now.getTime() - FUNNEL_WINDOW_DAYS * MS_PER_DAY);
	const [listingViews, addsToCart, totals] = await Promise.all([
		sumFunnelEvent(db, FunnelEvent.ListingView, since),
		sumFunnelEvent(db, FunnelEvent.AddToCart, since),
		countFunnelTotals(db, since),
	]);
	return {
		days: FUNNEL_WINDOW_DAYS,
		buyer: [
			{ stage: FunnelStage.ListingViews, count: listingViews },
			{ stage: FunnelStage.AddsToCart, count: addsToCart },
			{ stage: FunnelStage.CheckoutsStarted, count: totals.checkoutsStarted },
			{ stage: FunnelStage.OrdersPaid, count: totals.ordersPaid },
		],
		seller: [
			{ stage: FunnelStage.AccountsCreated, count: totals.accountsCreated },
			{ stage: FunnelStage.SellersRegistered, count: totals.sellersRegistered },
			{ stage: FunnelStage.SellersPayable, count: totals.sellersPayable },
			{ stage: FunnelStage.SellersWithListing, count: totals.sellersWithListing },
		],
	};
}
