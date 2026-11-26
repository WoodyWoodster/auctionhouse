export const API_ERROR = {
  notSignedIn: 'not_signed_in',
  sellerExists: 'seller_exists',
  sellerRequired: 'seller_required',
  sellerNotReady: 'seller_not_ready',
  listingNotFound: 'listing_not_found',
  listingNotDraft: 'listing_not_draft',
  listingNotOnSale: 'listing_not_on_sale',
  stockReserved: 'stock_reserved',
  messageNotHeld: 'message_not_held',
  listingNotRemoved: 'listing_not_removed',
  notRemovedByStaff: 'not_removed_by_staff',
  listingUnavailable: 'listing_unavailable',
  categoryNotFound: 'category_not_found',
  conditionGradeInvalid: 'condition_grade_invalid',
  attributesInvalid: 'attributes_invalid',
  declarationRequired: 'declaration_required',
  photosRequired: 'photos_required',
  shippingProfileNotFound: 'shipping_profile_not_found',
  shippingProfileExists: 'shipping_profile_exists',
  ownListing: 'own_listing',
  imageTooLarge: 'image_too_large',
  imageTypeUnsupported: 'image_type_unsupported',
  imageTooSmall: 'image_too_small',
  tooManyImages: 'too_many_images',
  imageNotFound: 'image_not_found',
  subOrderNotFound: 'sub_order_not_found',
  subOrderWrongState: 'sub_order_wrong_state',
  checkoutInProgress: 'checkout_in_progress',
  tooManyPendingCheckouts: 'too_many_pending_checkouts',
  cartEmpty: 'cart_empty',
  cartFull: 'cart_full',
  cartNotStarted: 'cart_not_started',
  conversationNotFound: 'conversation_not_found',
  ownListingConversation: 'own_listing_conversation',
  reviewNotAllowed: 'review_not_allowed',
  reviewExists: 'review_exists',
  reportExists: 'report_exists',
  reportNotFound: 'report_not_found',
  reportAlreadyResolved: 'report_already_resolved',
  orderDisputed: 'order_disputed',
  tooManyAttempts: 'too_many_attempts',
  accountSuspended: 'account_suspended',
  accountNotFound: 'account_not_found',
  accountAlreadySuspended: 'account_already_suspended',
  accountNotSuspended: 'account_not_suspended',
  staffAccount: 'staff_account',
} as const
export type ApiErrorCode = (typeof API_ERROR)[keyof typeof API_ERROR]

export const HTTP_STATUS = {
  badRequest: 400,
  unauthorized: 401,
  notFound: 404,
} as const

export const API_MESSAGE = {
  network: 'Could not reach Krimsy. Check your connection and try again.',
  unknown: 'Something went wrong on our side. Try again in a moment.',
  notSignedIn: 'You are signed out. Sign in again, then retry.',
  invalid: 'Some of those details were not accepted. Check them and try again.',
} as const

export interface ApiFailure {
  status: number | null
  code: string | null
  details: unknown
}

export type ApiMessages = Partial<Record<ApiErrorCode, string>>

function isApiErrorCode(code: string): code is ApiErrorCode {
  return Object.values<string>(API_ERROR).includes(code)
}

export function describeApiFailure(
  failure: ApiFailure,
  messages: ApiMessages = {},
  fallback: string = API_MESSAGE.unknown,
): string {
  if (failure.status === null) {
    return API_MESSAGE.network
  }
  if (failure.code !== null && isApiErrorCode(failure.code)) {
    const specific = messages[failure.code]
    if (specific !== undefined) {
      return specific
    }
  }
  if (failure.status === HTTP_STATUS.unauthorized) {
    return API_MESSAGE.notSignedIn
  }
  return failure.status === HTTP_STATUS.badRequest
    ? API_MESSAGE.invalid
    : fallback
}
