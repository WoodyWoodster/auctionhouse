import {
  API_ERROR,
  type ApiFailure,
  type ApiMessages,
  describeApiFailure,
  PROBLEM_REPORT_LIMITS,
  type SubOrder,
} from '@auctionhouse/api-client'
import { MAX_REVIEW_LENGTH, SubOrderStatus } from '@auctionhouse/domain'

export const REVIEW_STATE = {
  unavailable: 'unavailable',
  open: 'open',
  reviewed: 'reviewed',
} as const
export type ReviewState = (typeof REVIEW_STATE)[keyof typeof REVIEW_STATE]

export const MAX_REVIEWED_QUERY_IDS = 50
export const REVIEWED_QUERY_PARAM = 'subOrderId'

const REVIEWABLE_STATUSES: readonly SubOrderStatus[] = [
  SubOrderStatus.Delivered,
  SubOrderStatus.PayingOut,
  SubOrderStatus.PaidOut,
]

const PROTECTED_STATUSES: readonly SubOrderStatus[] = [
  SubOrderStatus.Paid,
  SubOrderStatus.Shipped,
  SubOrderStatus.Delivered,
]

const NOT_FOUND = 'This item could not be found.'

const CONFIRM_MESSAGES: ApiMessages = {
  [API_ERROR.subOrderWrongState]:
    'This item is no longer waiting for delivery confirmation. Its current status is shown above.',
  [API_ERROR.sellerNotReady]:
    'Your confirmation was recorded, but the seller cannot receive payouts yet, so payment has not been released. You do not need to do anything else.',
  [API_ERROR.subOrderNotFound]: NOT_FOUND,
}

const PROBLEM_MESSAGES: ApiMessages = {
  [API_ERROR.subOrderWrongState]:
    'A problem can no longer be reported for this item here. Its current status is shown above.',
  [API_ERROR.subOrderNotFound]: NOT_FOUND,
}

const REVIEW_MESSAGES: ApiMessages = {
  [API_ERROR.reviewNotAllowed]:
    'This item cannot be reviewed yet. Reviews open once it has been delivered.',
  [API_ERROR.subOrderNotFound]: NOT_FOUND,
}

export function canReview(subOrder: SubOrder): boolean {
  return REVIEWABLE_STATUSES.includes(subOrder.status)
}

export function isProtectionActive(subOrders: readonly SubOrder[]): boolean {
  return subOrders.some((subOrder) => PROTECTED_STATUSES.includes(subOrder.status))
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

export function describeConfirmFailure(failure: ApiFailure): string {
  return describeApiFailure(
    failure,
    CONFIRM_MESSAGES,
    'Delivery could not be confirmed right now. Try again in a moment.',
  )
}

export function describeProblemFailure(failure: ApiFailure): string {
  return describeApiFailure(
    failure,
    PROBLEM_MESSAGES,
    'Your report could not be sent right now. Try again in a moment.',
  )
}

export function describeReviewFailure(failure: ApiFailure): string {
  return describeApiFailure(
    failure,
    REVIEW_MESSAGES,
    'Your review could not be posted right now. Try again in a moment.',
  )
}

export function validateProblemDescription(value: string): string | null {
  const { length } = value.trim()
  if (length === 0) {
    return 'Describe what went wrong.'
  }
  if (length < PROBLEM_REPORT_LIMITS.descriptionMinLength) {
    return `Use at least ${PROBLEM_REPORT_LIMITS.descriptionMinLength} characters.`
  }
  return length > PROBLEM_REPORT_LIMITS.descriptionMaxLength
    ? `Use ${PROBLEM_REPORT_LIMITS.descriptionMaxLength} characters or fewer.`
    : null
}

export function validateReviewBody(value: string): string | null {
  return value.trim().length > MAX_REVIEW_LENGTH
    ? `Use ${MAX_REVIEW_LENGTH} characters or fewer.`
    : null
}
