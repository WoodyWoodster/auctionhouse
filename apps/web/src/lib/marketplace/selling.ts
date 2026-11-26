import type { AttributeValues, TraderStatus } from '@auctionhouse/domain'
import { ignoreBody, patchApi, postApi } from './api-client'
import {
  API_ERROR,
  type ApiFailure,
  type ApiMessages,
  describeApiFailure,
} from '@auctionhouse/api-client'
import { API_PATH } from '@auctionhouse/api-client'
import {
  readCreatedListingIdBody,
  readMinPhotos,
  readPayableBody,
  readRedirectUrlBody,
  readShippingProfileBody,
} from '@auctionhouse/api-client'

export interface NewSeller {
  displayName: string
  traderStatus: TraderStatus
}

export type ListingShipping =
  | { shippingMinorUnits: number }
  | { shippingProfileId: string }

export type NewListing = ListingShipping & {
  title: string
  description: string
  categoryId: string
  conditionGrade: string
  attributes: AttributeValues
  declarationAccepted: boolean
  priceMinorUnits: number
  quantity: number
}

export interface NewShippingProfile {
  name: string
  priceMinorUnits: number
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

const CATALOGUE_CHANGED_MESSAGE =
  'The choices for this kind of item have changed. Reload the page, then fill in the listing again.'

const LISTING_MESSAGES: ApiMessages = {
  [API_ERROR.sellerRequired]: SELLER_REQUIRED_MESSAGE,
  [API_ERROR.categoryNotFound]: CATALOGUE_CHANGED_MESSAGE,
  [API_ERROR.conditionGradeInvalid]: CATALOGUE_CHANGED_MESSAGE,
  [API_ERROR.attributesInvalid]:
    'Some item details were not accepted. Fix the fields marked below, then save again.',
  [API_ERROR.declarationRequired]:
    'Tick the declaration to list an item in this part of the marketplace.',
  [API_ERROR.shippingProfileNotFound]:
    'That shipping profile no longer exists. Reload the page and choose another.',
}

const SHIPPING_PROFILE_MESSAGES: ApiMessages = {
  [API_ERROR.sellerRequired]: SELLER_REQUIRED_MESSAGE,
  [API_ERROR.shippingProfileExists]:
    'You already have a shipping profile with that name. Use a different name.',
  [API_ERROR.shippingProfileNotFound]:
    'That shipping profile no longer exists. Reload the page to see your profiles.',
}

const SHIPPING_PROFILE_FALLBACK =
  'The shipping profile could not be saved. Try again in a moment.'

const PHOTOS_REQUIRED_FALLBACK_COUNT = 1

const PUBLISH_MESSAGES: ApiMessages = {
  [API_ERROR.sellerNotReady]:
    'Set up payouts before you publish. Buyers pay through Stripe, and Stripe needs your payout details before a listing can go on sale.',
  [API_ERROR.listingNotDraft]:
    'This listing is no longer a draft, so it cannot be published again.',
  [API_ERROR.listingNotFound]: 'This listing no longer exists.',
  [API_ERROR.sellerRequired]: SELLER_REQUIRED_MESSAGE,
}

const EDIT_MESSAGES: ApiMessages = {
  [API_ERROR.stockReserved]:
    'A buyer is paying for this item right now, so the stock cannot go that low. Nothing was changed. Try again in a few minutes.',
  [API_ERROR.listingNotOnSale]:
    'This listing has sold or been removed, so it can no longer be changed.',
  [API_ERROR.listingNotFound]: 'This listing no longer exists.',
  [API_ERROR.sellerRequired]: SELLER_REQUIRED_MESSAGE,
}

const APPEAL_MESSAGES: ApiMessages = {
  [API_ERROR.reportExists]:
    'You have already asked for a review of this listing. Staff will get to it.',
  [API_ERROR.listingNotRemoved]:
    'This listing is no longer removed, so there is nothing to review.',
  [API_ERROR.notRemovedByStaff]:
    'You took this listing off sale yourself, so there is no removal to review.',
  [API_ERROR.listingNotFound]: 'This listing no longer exists.',
}

const WITHDRAW_MESSAGES: ApiMessages = {
  [API_ERROR.listingNotOnSale]:
    'This listing has already sold or been removed, so there is nothing to take down.',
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

export interface ListingChanges {
  title: string
  description: string
  priceMinorUnits: number
  quantity?: number
}

export function editListing(listingId: string, changes: ListingChanges) {
  return patchApi(API_PATH.listing(listingId), changes, ignoreBody)
}

export function describeEditFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, EDIT_MESSAGES)
}

export function appealRemoval(listingId: string, note: string) {
  return postApi(API_PATH.appealListing(listingId), { note }, ignoreBody)
}

export function describeAppealFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, APPEAL_MESSAGES)
}

export function withdrawListing(listingId: string) {
  return postApi(API_PATH.withdrawListing(listingId), undefined, ignoreBody)
}

export function describeWithdrawFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, WITHDRAW_MESSAGES)
}

export function createShippingProfile(profile: NewShippingProfile) {
  return postApi(API_PATH.shippingProfiles, profile, readShippingProfileBody)
}

export function changeShippingProfilePrice(
  profileId: string,
  priceMinorUnits: number,
) {
  return patchApi(
    API_PATH.shippingProfile(profileId),
    { priceMinorUnits },
    readShippingProfileBody,
  )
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

function describePhotosRequired(details: unknown): string {
  const minPhotos = readMinPhotos(details) ?? PHOTOS_REQUIRED_FALLBACK_COUNT
  const needed = minPhotos === 1 ? 'at least 1 photo' : `at least ${minPhotos} photos`
  return `This listing needs ${needed} before it can be published. Add photos above, then publish again.`
}

export function describePublishFailure(failure: ApiFailure): string {
  return failure.code === API_ERROR.photosRequired
    ? describePhotosRequired(failure.details)
    : describeApiFailure(failure, PUBLISH_MESSAGES)
}

export function describeShippingProfileFailure(failure: ApiFailure): string {
  return describeApiFailure(
    failure,
    SHIPPING_PROFILE_MESSAGES,
    SHIPPING_PROFILE_FALLBACK,
  )
}

export function describeShipFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, SHIP_MESSAGES)
}
