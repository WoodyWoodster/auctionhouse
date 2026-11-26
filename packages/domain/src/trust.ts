export const ReportReason = {
	Counterfeit: "counterfeit",
	Prohibited: "prohibited",
	Misleading: "misleading",
	IntellectualProperty: "intellectual_property",
	Other: "other",
} as const;
export type ReportReason = (typeof ReportReason)[keyof typeof ReportReason];

export const ReportStatus = {
	Open: "open",
	Dismissed: "dismissed",
	ActionTaken: "action_taken",
} as const;
export type ReportStatus = (typeof ReportStatus)[keyof typeof ReportStatus];

export const ReportSource = {
	User: "user",
	Automated: "automated",
	Appeal: "appeal",
} as const;
export type ReportSource = (typeof ReportSource)[keyof typeof ReportSource];

export const MessageConcern = {
	OffSitePayment: "off_site_payment",
	Scam: "scam",
	Abuse: "abuse",
	Sexual: "sexual",
} as const;
export type MessageConcern = (typeof MessageConcern)[keyof typeof MessageConcern];

export const ListingConcern = {
	Weapons: "weapons",
	Drugs: "drugs",
	Counterfeit: "counterfeit",
	IllicitSource: "illicit_source",
	Wildlife: "wildlife",
	Sexual: "sexual",
	Hate: "hate",
	Unsafe: "unsafe",
} as const;
export type ListingConcern = (typeof ListingConcern)[keyof typeof ListingConcern];

export const HeldPayoutReason = {
	ProblemReported: "problem_reported",
	SellerSuspended: "seller_suspended",
} as const;
export type HeldPayoutReason = (typeof HeldPayoutReason)[keyof typeof HeldPayoutReason];

export const STRIKE_WINDOW_DAYS = 30;
export const STRIKES_BEFORE_REVIEW = 3;
export const MIN_RATING = 1;
export const MAX_RATING = 5;
export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_REVIEW_LENGTH = 2000;
export const MAX_REPORT_DETAILS_LENGTH = 2000;
export const MIN_STATEMENT_OF_REASONS_LENGTH = 20;
export const MIN_APPEAL_NOTE_LENGTH = 10;
export const MAX_EMAIL_LENGTH = 320;
export const PROBLEM_REPORT_LIMITS = { min: 10, max: 2000 } as const;
