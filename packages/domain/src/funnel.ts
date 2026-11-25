export const FunnelEvent = {
	ListingView: "listing_view",
	AddToCart: "add_to_cart",
} as const;
export type FunnelEvent = (typeof FunnelEvent)[keyof typeof FunnelEvent];

export const FunnelStage = {
	ListingViews: "listing_views",
	AddsToCart: "adds_to_cart",
	CheckoutsStarted: "checkouts_started",
	OrdersPaid: "orders_paid",
	AccountsCreated: "accounts_created",
	SellersRegistered: "sellers_registered",
	SellersPayable: "sellers_payable",
	SellersWithListing: "sellers_with_listing",
} as const;
export type FunnelStage = (typeof FunnelStage)[keyof typeof FunnelStage];

export const FUNNEL_WINDOW_DAYS = 30;

export interface FunnelStep {
	readonly stage: FunnelStage;
	readonly count: number;
}

export interface FunnelReport {
	readonly days: number;
	readonly buyer: readonly FunnelStep[];
	readonly seller: readonly FunnelStep[];
}
