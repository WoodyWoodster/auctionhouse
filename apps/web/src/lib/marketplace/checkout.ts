import {
  CHECKOUT_HOLD_TTL_MS,
  MAX_PENDING_CHECKOUTS_PER_BUYER,
} from '@auctionhouse/domain'
import { postApi } from './api-client'
import {
  API_ERROR,
  type ApiFailure,
  type ApiMessages,
  describeApiFailure,
} from '@auctionhouse/api-client'
import { API_PATH } from '@auctionhouse/api-client'
import { readRedirectUrlBody } from '@auctionhouse/api-client'

const MS_PER_MINUTE = 60_000
const HOLD_MINUTES = Math.ceil(CHECKOUT_HOLD_TTL_MS / MS_PER_MINUTE)

const CHECKOUT_MESSAGES: ApiMessages = {
  [API_ERROR.listingUnavailable]: `Someone else is buying this right now. If they do not finish paying, it becomes available again within about ${HOLD_MINUTES} minutes.`,
  [API_ERROR.ownListing]: 'This is your own listing, so you cannot buy it.',
  [API_ERROR.tooManyPendingCheckouts]: `You already have ${MAX_PENDING_CHECKOUTS_PER_BUYER} unfinished payments. Finish one, or wait about ${HOLD_MINUTES} minutes for one to expire, then try again.`,
  [API_ERROR.checkoutInProgress]:
    'You already started paying for this item and that payment is still open. Finish it there, or try again in a few minutes.',
  [API_ERROR.listingNotFound]: 'This listing is no longer for sale.',
  [API_ERROR.notSignedIn]: 'You are signed out. Sign in again to buy this.',
}

const CHECKOUT_FALLBACK =
  'Payment could not be started, and you have not been charged. Try again in a moment.'

export function startCheckout(listingId: string) {
  return postApi(API_PATH.checkout, { listingId }, readRedirectUrlBody)
}

export function describeCheckoutFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, CHECKOUT_MESSAGES, CHECKOUT_FALLBACK)
}
