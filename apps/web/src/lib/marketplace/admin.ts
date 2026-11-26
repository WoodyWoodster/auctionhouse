import {
  Currency,
  FunnelStage,
  TAX_EXPOSURE_ALERT_SHARE,
} from '@auctionhouse/domain'
import { ignoreBody, postApi } from './api-client'
import {
  API_ERROR,
  type ApiFailure,
  type ApiMessages,
  describeApiFailure,
} from '@auctionhouse/api-client'
import {
  API_PATH,
  readAccountToReviewBody,
  readSuspensionLiftResultBody,
  readSuspensionResultBody,
} from '@auctionhouse/api-client'
import type {
  FunnelStepCount,
  TaxJurisdiction,
} from '@auctionhouse/api-client'

export const LEDGER_CURRENCY = Currency.USD

const THRESHOLD_REACHED_SHARE = 1

const PERCENT_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'percent',
  maximumFractionDigits: 0,
})

const REPORT_GONE_MESSAGE =
  'This report was already resolved, possibly by another member of staff. The list has been refreshed.'

const RESOLVE_MESSAGES: ApiMessages = {
  [API_ERROR.reportAlreadyResolved]: REPORT_GONE_MESSAGE,
  [API_ERROR.reportNotFound]: REPORT_GONE_MESSAGE,
  [API_ERROR.listingNotFound]:
    'The listing for this report no longer exists, so it cannot be removed.',
  [API_ERROR.listingNotRemoved]:
    'This listing is not removed any more, so there is nothing to put back. The list has been refreshed.',
}

const RELEASE_MESSAGES: ApiMessages = {
  [API_ERROR.messageNotHeld]:
    'This message is no longer held, possibly released by another member of staff. The list has been refreshed.',
}

const PAYOUT_MESSAGES: ApiMessages = {
  [API_ERROR.orderDisputed]:
    'The buyer has opened a dispute with their bank for this order, so it cannot be refunded or released here. Resolve the dispute in Stripe first.',
  [API_ERROR.subOrderWrongState]:
    'This payout is no longer on hold. The list has been refreshed.',
  [API_ERROR.sellerNotReady]:
    'The seller cannot receive payouts right now, so nothing was released. They need to finish payout setup first.',
  [API_ERROR.subOrderNotFound]: 'This sale could not be found.',
}

const ACCOUNT_GONE_MESSAGE =
  'This account no longer exists. The list has been refreshed.'

const ACCOUNT_MESSAGES: ApiMessages = {
  [API_ERROR.accountAlreadySuspended]:
    'This account is already suspended, possibly by another member of staff. The list has been refreshed.',
  [API_ERROR.accountNotSuspended]:
    'This account is not suspended any more, possibly lifted by another member of staff. The list has been refreshed.',
  [API_ERROR.accountNotFound]: ACCOUNT_GONE_MESSAGE,
  [API_ERROR.staffAccount]:
    'This is a staff account. Staff accounts cannot be suspended.',
}

const FIND_ACCOUNT_MESSAGES: ApiMessages = {
  [API_ERROR.accountNotFound]:
    'No account uses that email address. Check the spelling and try again.',
}

const ACCOUNT_FALLBACK =
  'The account could not be updated right now. Nothing was changed. Try again in a moment.'

const FIND_ACCOUNT_FALLBACK =
  'The account could not be looked up right now. Try again in a moment.'

const RESOLVE_FALLBACK =
  'The report could not be updated right now. Nothing was changed. Try again in a moment.'

const PAYOUT_FALLBACK =
  'That did not go through and we could not confirm whether any money moved. Check the payment in Stripe before trying again.'

export function dismissReport(reportId: string, note: string) {
  return postApi(API_PATH.dismissReport(reportId), { note }, ignoreBody)
}

export function restoreListing(reportId: string, note: string) {
  return postApi(API_PATH.restoreReport(reportId), { note }, ignoreBody)
}

export function releaseMessage(messageId: string) {
  return postApi(API_PATH.releaseMessage(messageId), undefined, ignoreBody)
}

export function describeReleaseFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, RELEASE_MESSAGES, RESOLVE_FALLBACK)
}

export function takeDownListing(reportId: string, statementOfReasons: string) {
  return postApi(
    API_PATH.takeDownReport(reportId),
    { statementOfReasons },
    ignoreBody,
  )
}

export function refundHeldPayout(subOrderId: string) {
  return postApi(API_PATH.refundSubOrder(subOrderId), undefined, ignoreBody)
}

export function releaseHeldPayout(subOrderId: string) {
  return postApi(API_PATH.releaseSubOrder(subOrderId), undefined, ignoreBody)
}

export function findAccountByEmail(email: string) {
  return postApi(API_PATH.findAccount, { email }, readAccountToReviewBody)
}

export function suspendAccount(userId: string, statementOfReasons: string) {
  return postApi(
    API_PATH.suspendAccount(userId),
    { statementOfReasons },
    readSuspensionResultBody,
  )
}

export function liftSuspension(userId: string, note: string) {
  return postApi(
    API_PATH.liftSuspension(userId),
    { note },
    readSuspensionLiftResultBody,
  )
}

export function describeAccountFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, ACCOUNT_MESSAGES, ACCOUNT_FALLBACK)
}

export function describeFindAccountFailure(failure: ApiFailure): string {
  return describeApiFailure(
    failure,
    FIND_ACCOUNT_MESSAGES,
    FIND_ACCOUNT_FALLBACK,
  )
}

export function describeResolveReportFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, RESOLVE_MESSAGES, RESOLVE_FALLBACK)
}

export function describeHeldPayoutFailure(failure: ApiFailure): string {
  return failure.status === null
    ? PAYOUT_FALLBACK
    : describeApiFailure(failure, PAYOUT_MESSAGES, PAYOUT_FALLBACK)
}

export function formatShare(share: number): string {
  return PERCENT_FORMATTER.format(share)
}

export const TAX_ALERT_SHARE_LABEL = formatShare(TAX_EXPOSURE_ALERT_SHARE)

export function taxStatusLabel(jurisdiction: TaxJurisdiction): string {
  if (jurisdiction.share >= THRESHOLD_REACHED_SHARE) {
    return 'Threshold reached'
  }
  return jurisdiction.nearingThreshold
    ? 'Nearing threshold'
    : 'Below alert level'
}

export const FUNNEL_STAGE_LABEL: Record<FunnelStage, string> = {
  [FunnelStage.ListingViews]: 'Listing views',
  [FunnelStage.AddsToCart]: 'Adds to cart',
  [FunnelStage.CheckoutsStarted]: 'Checkouts started',
  [FunnelStage.OrdersPaid]: 'Orders paid',
  [FunnelStage.AccountsCreated]: 'Accounts created',
  [FunnelStage.SellersRegistered]: 'Shops opened',
  [FunnelStage.SellersPayable]: 'Shops ready to be paid',
  [FunnelStage.SellersWithListing]: 'Shops with a published listing',
}

export function stepRate(
  steps: readonly FunnelStepCount[],
  index: number,
): string | null {
  const previous = steps[index - 1]
  const current = steps[index]
  if (!previous || !current || previous.count === 0) {
    return null
  }
  return formatShare(current.count / previous.count)
}
