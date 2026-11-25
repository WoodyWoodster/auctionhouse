import {
  API_ERROR,
  type ApiFailure,
  type ApiMessages,
  type CartItem,
  describeApiFailure,
} from '@auctionhouse/api-client'
import {
  CHECKOUT_HOLD_TTL_MS,
  Currency,
  ListingStatus,
  MAX_CART_LINES,
  MAX_PENDING_CHECKOUTS_PER_BUYER,
} from '@auctionhouse/domain'

const MS_PER_MINUTE = 60_000
const HOLD_MINUTES = Math.ceil(CHECKOUT_HOLD_TTL_MS / MS_PER_MINUTE)

export const CART_CURRENCY = Currency.USD

const UNAVAILABLE_LABEL = {
  sold: 'Sold',
  reserved: 'Another buyer is paying for this',
  other: 'No longer available',
} as const

const UNAVAILABLE_NOTE = {
  reserved:
    'Not included in your total. It comes back if they do not finish paying.',
  other: 'Not included in your total.',
} as const

const ADD_MESSAGES: ApiMessages = {
  [API_ERROR.listingNotFound]:
    'This listing is no longer for sale, so it was not added to your cart.',
  [API_ERROR.ownListing]:
    'This is your own listing, so you cannot add it to your cart.',
  [API_ERROR.cartFull]: `Your cart already holds ${MAX_CART_LINES} items, which is the most it can take. Remove one, then try again.`,
  [API_ERROR.notSignedIn]: 'You are signed out. Sign in again to use your cart.',
}

const ADD_FALLBACK =
  'This could not be added to your cart right now. Try again in a moment.'

const REMOVE_FALLBACK =
  'This could not be removed from your cart right now. Try again in a moment.'

const TOO_MANY_PENDING = `You already have ${MAX_PENDING_CHECKOUTS_PER_BUYER} unfinished payments. Finish one, or wait about ${HOLD_MINUTES} minutes for one to expire, then try again.`

const CART_CHECKOUT_MESSAGES: ApiMessages = {
  [API_ERROR.cartEmpty]:
    'Nothing in your cart can be bought right now, so payment was not started.',
  [API_ERROR.listingUnavailable]:
    'Another buyer just started paying for an item in your cart, so payment was not started. It is marked below, and you can pay for the rest now.',
  [API_ERROR.ownListing]:
    'One of these items is your own listing, so you cannot buy it. Remove it, then try again.',
  [API_ERROR.checkoutInProgress]:
    'You already started paying for one of these items and that payment is still open. Finish it from your orders, or try again in a few minutes.',
  [API_ERROR.tooManyPendingCheckouts]: TOO_MANY_PENDING,
  [API_ERROR.cartFull]: `A single payment can cover at most ${MAX_CART_LINES} items. Remove some, then try again.`,
  [API_ERROR.notSignedIn]: 'You are signed out. Sign in again to pay.',
}

const BUY_NOW_MESSAGES: ApiMessages = {
  [API_ERROR.listingUnavailable]: `Someone else is buying this right now. If they do not finish paying, it becomes available again within about ${HOLD_MINUTES} minutes.`,
  [API_ERROR.ownListing]: 'This is your own listing, so you cannot buy it.',
  [API_ERROR.tooManyPendingCheckouts]: TOO_MANY_PENDING,
  [API_ERROR.checkoutInProgress]:
    'You already started paying for this item and that payment is still open. Finish it there, or try again in a few minutes.',
  [API_ERROR.listingNotFound]: 'This listing is no longer for sale.',
  [API_ERROR.notSignedIn]: 'You are signed out. Sign in again to buy this.',
}

const CHECKOUT_FALLBACK =
  'Payment could not be started, and you have not been charged. Try again in a moment.'

export function describeAddToCartFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, ADD_MESSAGES, ADD_FALLBACK)
}

export function describeRemoveFromCartFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, {}, REMOVE_FALLBACK)
}

export function describeCartCheckoutFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, CART_CHECKOUT_MESSAGES, CHECKOUT_FALLBACK)
}

export function describeBuyNowFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, BUY_NOW_MESSAGES, CHECKOUT_FALLBACK)
}

export function unavailableLabel(item: CartItem): string | null {
  if (item.purchasable) {
    return null
  }
  if (item.reserved) {
    return UNAVAILABLE_LABEL.reserved
  }
  return item.listing.status === ListingStatus.Sold
    ? UNAVAILABLE_LABEL.sold
    : UNAVAILABLE_LABEL.other
}

export function unavailableNote(item: CartItem): string {
  return item.reserved ? UNAVAILABLE_NOTE.reserved : UNAVAILABLE_NOTE.other
}
