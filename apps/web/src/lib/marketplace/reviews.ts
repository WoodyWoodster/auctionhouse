import { MAX_RATING, MIN_RATING, SubOrderStatus } from '@auctionhouse/domain'
import { ignoreBody, postApi } from './api-client'
import {
  API_ERROR,
  type ApiFailure,
  type ApiMessages,
  describeApiFailure,
} from '@auctionhouse/api-client'
import { API_PATH } from '@auctionhouse/api-client'
import type { ReviewSummary, SubOrder } from '@auctionhouse/api-client'

export const REVIEW_STATE = {
  unavailable: 'unavailable',
  open: 'open',
  reviewed: 'reviewed',
} as const
export type ReviewState = (typeof REVIEW_STATE)[keyof typeof REVIEW_STATE]

const REVIEWABLE_STATUSES: readonly SubOrderStatus[] = [
  SubOrderStatus.Delivered,
  SubOrderStatus.PayingOut,
  SubOrderStatus.PaidOut,
]

const AVERAGE_FRACTION_DIGITS = 1

const REVIEW_MESSAGES: ApiMessages = {
  [API_ERROR.reviewNotAllowed]:
    'This item cannot be reviewed yet. Reviews open once it has been delivered.',
  [API_ERROR.subOrderNotFound]: 'This item could not be found.',
}

const REVIEW_FALLBACK =
  'Your review could not be posted right now. Try again in a moment.'

export const RATINGS: readonly number[] = Array.from(
  { length: MAX_RATING - MIN_RATING + 1 },
  (_, index) => MAX_RATING - index,
)

export function canReview(subOrder: SubOrder): boolean {
  return REVIEWABLE_STATUSES.includes(subOrder.status)
}

export function reviewState(
  subOrder: SubOrder,
  reviewedSubOrderIds: readonly string[],
): ReviewState {
  if (!canReview(subOrder)) {
    return REVIEW_STATE.unavailable
  }
  return reviewedSubOrderIds.includes(subOrder.id)
    ? REVIEW_STATE.reviewed
    : REVIEW_STATE.open
}

export function ratingLabel(rating: number): string {
  return `${rating} out of ${MAX_RATING}`
}

export function reviewCountLabel(count: number): string {
  return count === 1 ? '1 review' : `${count} reviews`
}

export function averageRatingLabel(summary: ReviewSummary): string | null {
  return summary.average === null || summary.count === 0
    ? null
    : ratingLabel(Number(summary.average.toFixed(AVERAGE_FRACTION_DIGITS)))
}

export function leaveReview(subOrderId: string, rating: number, body: string) {
  return postApi(
    API_PATH.reviewSubOrder(subOrderId),
    { rating, body },
    ignoreBody,
  )
}

export function isAlreadyReviewed(failure: ApiFailure): boolean {
  return failure.code === API_ERROR.reviewExists
}

export function describeReviewFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, REVIEW_MESSAGES, REVIEW_FALLBACK)
}
