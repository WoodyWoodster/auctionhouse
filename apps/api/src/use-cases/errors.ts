export const UseCaseErrorCode = {
	SellerExists: "seller_exists",
	SellerRequired: "seller_required",
	SellerNotReady: "seller_not_ready",
	RegionUnavailable: "region_unavailable",
	ListingNotFound: "listing_not_found",
	ListingNotDraft: "listing_not_draft",
	ListingUnavailable: "listing_unavailable",
	CategoryNotFound: "category_not_found",
	ConditionGradeInvalid: "condition_grade_invalid",
	AttributesInvalid: "attributes_invalid",
	DeclarationRequired: "declaration_required",
	PhotosRequired: "photos_required",
	ShopNotFound: "shop_not_found",
	ConversationNotFound: "conversation_not_found",
	OwnListingConversation: "own_listing_conversation",
	ReviewNotAllowed: "review_not_allowed",
	ReviewExists: "review_exists",
	ReportExists: "report_exists",
	ReportNotFound: "report_not_found",
	ReportAlreadyResolved: "report_already_resolved",
	ShippingProfileNotFound: "shipping_profile_not_found",
	ShippingProfileExists: "shipping_profile_exists",
	ImageTooLarge: "image_too_large",
	ImageTypeUnsupported: "image_type_unsupported",
	TooManyImages: "too_many_images",
	ImageNotFound: "image_not_found",
	OwnListing: "own_listing",
	CartEmpty: "cart_empty",
	CartFull: "cart_full",
	OrderNotFound: "order_not_found",
	SubOrderNotFound: "sub_order_not_found",
	SubOrderWrongState: "sub_order_wrong_state",
	OrderDisputed: "order_disputed",
	CheckoutInProgress: "checkout_in_progress",
	TooManyPendingCheckouts: "too_many_pending_checkouts",
} as const;
export type UseCaseErrorCode = (typeof UseCaseErrorCode)[keyof typeof UseCaseErrorCode];

const STATUS_BY_CODE = {
	[UseCaseErrorCode.SellerExists]: 409,
	[UseCaseErrorCode.SellerRequired]: 403,
	[UseCaseErrorCode.SellerNotReady]: 409,
	[UseCaseErrorCode.RegionUnavailable]: 409,
	[UseCaseErrorCode.ListingNotFound]: 404,
	[UseCaseErrorCode.ListingNotDraft]: 409,
	[UseCaseErrorCode.ListingUnavailable]: 409,
	[UseCaseErrorCode.CategoryNotFound]: 404,
	[UseCaseErrorCode.ConditionGradeInvalid]: 422,
	[UseCaseErrorCode.AttributesInvalid]: 422,
	[UseCaseErrorCode.DeclarationRequired]: 422,
	[UseCaseErrorCode.PhotosRequired]: 409,
	[UseCaseErrorCode.ShopNotFound]: 404,
	[UseCaseErrorCode.ConversationNotFound]: 404,
	[UseCaseErrorCode.OwnListingConversation]: 409,
	[UseCaseErrorCode.ReviewNotAllowed]: 409,
	[UseCaseErrorCode.ReviewExists]: 409,
	[UseCaseErrorCode.ReportExists]: 409,
	[UseCaseErrorCode.ReportNotFound]: 404,
	[UseCaseErrorCode.ReportAlreadyResolved]: 409,
	[UseCaseErrorCode.ShippingProfileNotFound]: 404,
	[UseCaseErrorCode.ShippingProfileExists]: 409,
	[UseCaseErrorCode.ImageTooLarge]: 413,
	[UseCaseErrorCode.ImageTypeUnsupported]: 415,
	[UseCaseErrorCode.TooManyImages]: 409,
	[UseCaseErrorCode.ImageNotFound]: 404,
	[UseCaseErrorCode.OwnListing]: 409,
	[UseCaseErrorCode.CartEmpty]: 409,
	[UseCaseErrorCode.CartFull]: 409,
	[UseCaseErrorCode.OrderNotFound]: 404,
	[UseCaseErrorCode.SubOrderNotFound]: 404,
	[UseCaseErrorCode.SubOrderWrongState]: 409,
	[UseCaseErrorCode.OrderDisputed]: 409,
	[UseCaseErrorCode.CheckoutInProgress]: 409,
	[UseCaseErrorCode.TooManyPendingCheckouts]: 429,
} as const satisfies Record<UseCaseErrorCode, number>;

export class UseCaseError extends Error {
	constructor(
		readonly code: UseCaseErrorCode,
		readonly details?: Readonly<Record<string, unknown>>,
	) {
		super(code);
	}

	get status() {
		return STATUS_BY_CODE[this.code];
	}
}
