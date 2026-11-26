export const Region = {
	US: "US",
	UK: "UK",
	EU: "EU",
} as const;
export type Region = (typeof Region)[keyof typeof Region];

export const Currency = {
	USD: "usd",
	GBP: "gbp",
	EUR: "eur",
} as const;
export type Currency = (typeof Currency)[keyof typeof Currency];

export const TraderStatus = {
	Private: "private",
	Trader: "trader",
} as const;
export type TraderStatus = (typeof TraderStatus)[keyof typeof TraderStatus];

export const ListingCondition = {
	New: "new",
	MadeToOrder: "made_to_order",
	Used: "used",
} as const;
export type ListingCondition = (typeof ListingCondition)[keyof typeof ListingCondition];

export const ListingStatus = {
	Draft: "draft",
	Active: "active",
	Sold: "sold",
	Removed: "removed",
	Suspended: "suspended",
} as const;
export type ListingStatus = (typeof ListingStatus)[keyof typeof ListingStatus];

export const OrderStatus = {
	Pending: "pending",
	Paid: "paid",
	Cancelled: "cancelled",
} as const;
export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export const SubOrderStatus = {
	Pending: "pending",
	Paid: "paid",
	Shipped: "shipped",
	Delivered: "delivered",
	ProblemReported: "problem_reported",
	PayingOut: "paying_out",
	PaidOut: "paid_out",
	Refunding: "refunding",
	Refunded: "refunded",
	Cancelled: "cancelled",
} as const;
export type SubOrderStatus = (typeof SubOrderStatus)[keyof typeof SubOrderStatus];

export const LedgerEntryType = {
	Charge: "charge",
	Commission: "commission",
	Transfer: "transfer",
	Refund: "refund",
	TransferReversal: "transfer_reversal",
	ProcessingFee: "processing_fee",
	Dispute: "dispute",
	SellerDebt: "seller_debt",
	SellerDebtRecovery: "seller_debt_recovery",
} as const;
export type LedgerEntryType = (typeof LedgerEntryType)[keyof typeof LedgerEntryType];

export const DisputeStatus = {
	Inquiry: "inquiry",
	Open: "open",
	Won: "won",
	Lost: "lost",
} as const;
export type DisputeStatus = (typeof DisputeStatus)[keyof typeof DisputeStatus];

export const APP_SCHEME = "krimsy";

export const CheckoutReturn = {
	Web: "web",
	App: "app",
} as const;
export type CheckoutReturn = (typeof CheckoutReturn)[keyof typeof CheckoutReturn];
