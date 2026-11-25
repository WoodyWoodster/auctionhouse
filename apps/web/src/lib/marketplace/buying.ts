import { ignoreBody, postApi } from './api-client'
import {
  API_ERROR,
  type ApiFailure,
  type ApiMessages,
  describeApiFailure,
} from '@auctionhouse/api-client'
import { API_PATH } from '@auctionhouse/api-client'

const CONFIRM_MESSAGES: ApiMessages = {
  [API_ERROR.subOrderWrongState]:
    'This item is no longer waiting for delivery confirmation. Its current status is shown above.',
  [API_ERROR.sellerNotReady]:
    'Your confirmation was recorded, but the seller cannot receive payouts yet, so payment has not been released. You do not need to do anything else.',
  [API_ERROR.subOrderNotFound]: 'This item could not be found.',
}

const REPORT_MESSAGES: ApiMessages = {
  [API_ERROR.subOrderWrongState]:
    'A problem can no longer be reported for this item here. Its current status is shown above.',
  [API_ERROR.subOrderNotFound]: 'This item could not be found.',
}

const REPORT_FALLBACK =
  'Your report could not be sent right now. Try again in a moment.'

const CONFIRM_FALLBACK =
  'Delivery could not be confirmed right now. Try again in a moment.'

export function confirmDelivery(subOrderId: string) {
  return postApi(API_PATH.confirmDelivery(subOrderId), undefined, ignoreBody)
}

export function describeConfirmFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, CONFIRM_MESSAGES, CONFIRM_FALLBACK)
}

export function reportProblem(subOrderId: string, description: string) {
  return postApi(API_PATH.reportProblem(subOrderId), { description }, ignoreBody)
}

export function describeReportFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, REPORT_MESSAGES, REPORT_FALLBACK)
}
