import type { ListingCondition, TraderStatus } from '@auctionhouse/domain'
import { ignoreBody, postApi } from './api-client'
import {
  API_ERROR,
  type ApiFailure,
  type ApiMessages,
  describeApiFailure,
} from './api-errors'
import { API_PATH } from './api-paths'
import {
  readCreatedListingIdBody,
  readPayableBody,
  readRedirectUrlBody,
} from './read'

export interface NewSeller {
  displayName: string
  traderStatus: TraderStatus
}

export interface NewListing {
  title: string
  description: string
  condition: ListingCondition
  priceMinorUnits: number
  shippingMinorUnits: number
  quantity: number
}

const SELLER_REQUIRED_MESSAGE =
  'You need a seller profile first. Go to the Sell page to create one.'

const REGISTER_MESSAGES: ApiMessages = {
  [API_ERROR.sellerExists]:
    'You already have a seller profile. Reload this page to see it.',
}

const ONBOARDING_MESSAGES: ApiMessages = {
  [API_ERROR.sellerRequired]: SELLER_REQUIRED_MESSAGE,
}

const ONBOARDING_FALLBACK =
  'Payout setup could not be started. Try again in a moment.'

const PAYOUT_CHECK_FALLBACK =
  'We could not check your payout setup with Stripe. Try again in a moment.'

const LISTING_MESSAGES: ApiMessages = {
  [API_ERROR.sellerRequired]: SELLER_REQUIRED_MESSAGE,
}

const PUBLISH_MESSAGES: ApiMessages = {
  [API_ERROR.sellerNotReady]:
    'Set up payouts before you publish. Buyers pay through Stripe, and Stripe needs your payout details before a listing can go on sale.',
  [API_ERROR.listingNotDraft]:
    'This listing is no longer a draft, so it cannot be published again.',
  [API_ERROR.listingNotFound]: 'This listing no longer exists.',
  [API_ERROR.sellerRequired]: SELLER_REQUIRED_MESSAGE,
}

const SHIP_MESSAGES: ApiMessages = {
  [API_ERROR.subOrderWrongState]:
    'This sale is no longer waiting to be shipped. Its current status is shown above.',
  [API_ERROR.subOrderNotFound]: 'This sale could not be found.',
}

export function registerSeller(seller: NewSeller) {
  return postApi(API_PATH.sellers, seller, ignoreBody)
}

export function startOnboarding() {
  return postApi(API_PATH.onboarding, undefined, readRedirectUrlBody)
}

export function refreshPayoutStatus() {
  return postApi(API_PATH.onboardingRefresh, undefined, readPayableBody)
}

export function createListing(listing: NewListing) {
  return postApi(API_PATH.listings, listing, readCreatedListingIdBody)
}

export function publishListing(listingId: string) {
  return postApi(API_PATH.publishListing(listingId), undefined, ignoreBody)
}

export function shipSale(subOrderId: string, trackingNumber: string) {
  return postApi(
    API_PATH.shipSubOrder(subOrderId),
    { trackingNumber },
    ignoreBody,
  )
}

export function describeRegisterFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, REGISTER_MESSAGES)
}

export function describeOnboardingFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, ONBOARDING_MESSAGES, ONBOARDING_FALLBACK)
}

export function describePayoutCheckFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, ONBOARDING_MESSAGES, PAYOUT_CHECK_FALLBACK)
}

export function describeListingFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, LISTING_MESSAGES)
}

export function describePublishFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, PUBLISH_MESSAGES)
}

export function describeShipFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, SHIP_MESSAGES)
}
