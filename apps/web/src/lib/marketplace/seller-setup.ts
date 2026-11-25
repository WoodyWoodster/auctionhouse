import {
  AUTO_DELIVERY_DAYS,
  ListingStatus,
  PROBLEM_WINDOW_DAYS,
} from '@auctionhouse/domain'
import type { Seller, SellerListing } from '@auctionhouse/api-client'
import {
  type ProgressStep,
  STEP_STATE,
  type StepState,
} from '#/lib/progress'

export const SELLER_NEXT_STEP = {
  payouts: 'payouts',
  firstListing: 'firstListing',
  publish: 'publish',
  none: 'none',
} as const
export type SellerNextStep =
  (typeof SELLER_NEXT_STEP)[keyof typeof SELLER_NEXT_STEP]

export const SELLER_STEP_LABEL = {
  shop: 'Shop created',
  payouts: 'Payouts ready',
  listing: 'First listing published',
} as const

export const SELL_ANCHOR = {
  newListing: 'new-listing',
  listings: 'your-listings',
} as const

export const PAYOUT_TIMING = `You are paid when the buyer confirms delivery. If they do not confirm, you are paid ${PROBLEM_WINDOW_DAYS} days after the carrier reports delivery, or ${AUTO_DELIVERY_DAYS + PROBLEM_WINDOW_DAYS} days after you ship at the latest, unless the buyer reports a problem.`

export const PAYOUT_TIMING_SHORT = `Paid when the buyer confirms delivery, or ${PROBLEM_WINDOW_DAYS} days after it arrives.`

export interface SellerSetup {
  steps: readonly ProgressStep[]
  next: SellerNextStep
}

function hasPublished(listings: readonly SellerListing[]): boolean {
  return listings.some((listing) => listing.status !== ListingStatus.Draft)
}

function nextStep(
  seller: Seller,
  listings: readonly SellerListing[],
): SellerNextStep {
  if (!seller.payoutsActive) {
    return SELLER_NEXT_STEP.payouts
  }
  if (hasPublished(listings)) {
    return SELLER_NEXT_STEP.none
  }
  return listings.length > 0
    ? SELLER_NEXT_STEP.publish
    : SELLER_NEXT_STEP.firstListing
}

function listingStepState(
  seller: Seller,
  listings: readonly SellerListing[],
): StepState {
  if (hasPublished(listings)) {
    return STEP_STATE.done
  }
  return seller.payoutsActive ? STEP_STATE.current : STEP_STATE.upcoming
}

export function describeSellerSetup(
  seller: Seller,
  listings: readonly SellerListing[],
): SellerSetup {
  return {
    steps: [
      { label: SELLER_STEP_LABEL.shop, state: STEP_STATE.done },
      {
        label: SELLER_STEP_LABEL.payouts,
        state: seller.payoutsActive ? STEP_STATE.done : STEP_STATE.current,
      },
      {
        label: SELLER_STEP_LABEL.listing,
        state: listingStepState(seller, listings),
      },
    ],
    next: nextStep(seller, listings),
  }
}

export const NEW_SELLER_STEPS: readonly ProgressStep[] = [
  { label: 'Create your shop', state: STEP_STATE.current },
  { label: 'Set up payouts', state: STEP_STATE.upcoming },
  { label: 'Publish a listing', state: STEP_STATE.upcoming },
]
