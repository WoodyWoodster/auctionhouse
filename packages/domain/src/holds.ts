export const HoldState = {
	Active: "active",
	Committed: "committed",
} as const;
export type HoldState = (typeof HoldState)[keyof typeof HoldState];

export const HoldOutcome = {
	Held: "held",
	Unavailable: "unavailable",
} as const;
export type HoldOutcome = (typeof HoldOutcome)[keyof typeof HoldOutcome];

export const CommitOutcome = {
	Committed: "committed",
	NotFound: "not_found",
} as const;
export type CommitOutcome = (typeof CommitOutcome)[keyof typeof CommitOutcome];

export const CHECKOUT_SESSION_TTL_MS = 30 * 60 * 1000;
export const CHECKOUT_HOLD_TTL_MS = 35 * 60 * 1000;
export const MAX_CART_LINES = 50;
export const GUEST_CART_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const MAX_PENDING_CHECKOUTS_PER_BUYER = 3;
