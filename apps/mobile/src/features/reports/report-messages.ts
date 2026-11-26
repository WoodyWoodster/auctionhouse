import {
  API_ERROR,
  type ApiFailure,
  type ApiMessages,
  describeApiFailure,
} from '@auctionhouse/api-client'
import { MAX_REPORT_DETAILS_LENGTH } from '@auctionhouse/domain'
import { APP_NAME } from '@/lib/brand'

export const REPORT_OUTCOME = {
  sent: 'sent',
  alreadyReported: 'already_reported',
} as const
export type ReportOutcome = (typeof REPORT_OUTCOME)[keyof typeof REPORT_OUTCOME]

export const REPORT_OUTCOME_MESSAGE: Record<ReportOutcome, string> = {
  [REPORT_OUTCOME.sent]: `Thank you. Your report was sent to ${APP_NAME} staff, who will review this listing.`,
  [REPORT_OUTCOME.alreadyReported]:
    'You have already reported this listing. Staff are reviewing your report, so there is no need to send it again.',
}

export const REPORT_PRIVACY_NOTE = `Only ${APP_NAME} staff read this. The seller is not told who reported the listing.`
export const REASON_REQUIRED = 'Choose a reason.'
export const DETAILS_TOO_LONG = `Use ${MAX_REPORT_DETAILS_LENGTH} characters or fewer.`

const REPORT_MESSAGES: ApiMessages = {
  [API_ERROR.listingNotFound]:
    'This listing is no longer on sale, so it cannot be reported here.',
  [API_ERROR.tooManyAttempts]:
    'You are sending reports too quickly. Wait a minute, then try again.',
}
const REPORT_FALLBACK =
  'Your report could not be sent right now. Try again in a moment.'

export function isAlreadyReported(failure: ApiFailure): boolean {
  return failure.code === API_ERROR.reportExists
}

export function describeReportFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, REPORT_MESSAGES, REPORT_FALLBACK)
}
