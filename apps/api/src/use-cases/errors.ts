export const UseCaseErrorCode = {
	SellerExists: "seller_exists",
	SellerRequired: "seller_required",
	SellerNotReady: "seller_not_ready",
	ListingNotFound: "listing_not_found",
	ListingNotDraft: "listing_not_draft",
} as const;
export type UseCaseErrorCode = (typeof UseCaseErrorCode)[keyof typeof UseCaseErrorCode];

const STATUS_BY_CODE = {
	[UseCaseErrorCode.SellerExists]: 409,
	[UseCaseErrorCode.SellerRequired]: 403,
	[UseCaseErrorCode.SellerNotReady]: 409,
	[UseCaseErrorCode.ListingNotFound]: 404,
	[UseCaseErrorCode.ListingNotDraft]: 409,
} as const satisfies Record<UseCaseErrorCode, number>;

export class UseCaseError extends Error {
	constructor(readonly code: UseCaseErrorCode) {
		super(code);
	}

	get status() {
		return STATUS_BY_CODE[this.code];
	}
}
