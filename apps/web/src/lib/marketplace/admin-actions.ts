import { MIN_STATEMENT_OF_REASONS_LENGTH } from '@auctionhouse/domain'
import type { FieldValidator } from '#/lib/forms/use-form'
import { formatMoney } from '@auctionhouse/api-client'
import {
  dismissReport,
  refundHeldPayout,
  releaseHeldPayout,
  restoreListing,
  takeDownListing,
} from './admin'
import type { ApiResult } from './api-client'
import { API_ERROR, type ApiFailure } from '@auctionhouse/api-client'
import type { HeldPayout } from '@auctionhouse/api-client'
import {
  validateDismissNote,
  validateRestoreNote,
  validateStatementOfReasons,
} from './validation'

export const REPORT_ACTION = {
  dismiss: 'dismiss',
  takeDown: 'take_down',
  restore: 'restore',
  uphold: 'uphold',
} as const

export const ON_SALE_REPORT_ACTIONS: readonly ReportAction[] = [
  REPORT_ACTION.dismiss,
  REPORT_ACTION.takeDown,
]
export const REMOVED_REPORT_ACTIONS: readonly ReportAction[] = [
  REPORT_ACTION.restore,
  REPORT_ACTION.uphold,
]
export type ReportAction = (typeof REPORT_ACTION)[keyof typeof REPORT_ACTION]

export const PAYOUT_ACTION = { refund: 'refund', release: 'release' } as const
export type PayoutAction = (typeof PAYOUT_ACTION)[keyof typeof PAYOUT_ACTION]

interface ReportActionDetails {
  trigger: string
  fieldLabel: string
  hint: string
  submit: string
  submitting: string
  done: string
  validate: FieldValidator
  send: (reportId: string, text: string) => Promise<ApiResult<null>>
}

interface PayoutActionDetails {
  trigger: string
  question: (payout: HeldPayout) => string
  confirm: (payout: HeldPayout) => string
  running: string
  done: (payout: HeldPayout) => string
  send: (subOrderId: string) => Promise<ApiResult<null>>
}

function amount(payout: HeldPayout): string {
  return formatMoney(payout.amountMinorUnits, payout.currency)
}

export const REPORT_ACTION_DETAILS: Record<ReportAction, ReportActionDetails> = {
  [REPORT_ACTION.dismiss]: {
    trigger: 'Dismiss',
    fieldLabel: 'Why is this report being dismissed?',
    hint: 'Kept on the report for other staff. The listing stays on sale.',
    submit: 'Dismiss report',
    submitting: 'Dismissing…',
    done: 'Report dismissed. The listing stays on sale.',
    validate: validateDismissNote,
    send: dismissReport,
  },
  [REPORT_ACTION.takeDown]: {
    trigger: 'Remove listing',
    fieldLabel: 'Statement of reasons',
    hint: `Use at least ${MIN_STATEMENT_OF_REASONS_LENGTH} characters. The seller reads this on their selling page, so say which rule the listing broke. Removing takes the listing off sale straight away and closes every open report about it.`,
    submit: 'Remove listing',
    submitting: 'Removing…',
    done: 'Listing removed. The seller now sees the statement of reasons on their selling page.',
    validate: validateStatementOfReasons,
    send: takeDownListing,
  },
  [REPORT_ACTION.restore]: {
    trigger: 'Put back on sale',
    fieldLabel: 'Note for the record',
    hint: 'Say why the listing is allowed. Putting it back makes it buyable again straight away and closes every open report about it.',
    submit: 'Put back on sale',
    submitting: 'Restoring…',
    done: 'Listing is back on sale. Automatic screening will not remove it again.',
    validate: validateRestoreNote,
    send: restoreListing,
  },
  [REPORT_ACTION.uphold]: {
    trigger: 'Keep removed',
    fieldLabel: 'Statement of reasons',
    hint: `Use at least ${MIN_STATEMENT_OF_REASONS_LENGTH} characters. This replaces the automatic notice on the seller's selling page, so say which rule the listing broke.`,
    submit: 'Keep removed',
    submitting: 'Saving…',
    done: 'Removal confirmed. The seller now sees your statement of reasons.',
    validate: validateStatementOfReasons,
    send: takeDownListing,
  },
}

export const PAYOUT_ACTION_DETAILS: Record<PayoutAction, PayoutActionDetails> = {
  [PAYOUT_ACTION.refund]: {
    trigger: 'Refund buyer',
    question: (payout) =>
      `Refund ${amount(payout)} to ${payout.buyerName}? The money goes back to the buyer and ${payout.sellerName} is not paid for this sale. This cannot be undone.`,
    confirm: (payout) => `Yes, refund ${amount(payout)}`,
    running: 'Refunding…',
    done: (payout) =>
      `Refund of ${amount(payout)} to ${payout.buyerName} started.`,
    send: refundHeldPayout,
  },
  [PAYOUT_ACTION.release]: {
    trigger: 'Release to seller',
    question: (payout) =>
      `Release the payout for this ${amount(payout)} sale to ${payout.sellerName}? ${payout.buyerName} is not refunded. This cannot be undone.`,
    confirm: (payout) => `Yes, pay ${payout.sellerName}`,
    running: 'Releasing…',
    done: (payout) => `Payout released to ${payout.sellerName}.`,
    send: releaseHeldPayout,
  },
}

const ALREADY_HANDLED_CODES: readonly string[] = [
  API_ERROR.reportAlreadyResolved,
  API_ERROR.reportNotFound,
  API_ERROR.subOrderWrongState,
  API_ERROR.subOrderNotFound,
]

export function isAlreadyHandled(failure: ApiFailure): boolean {
  return failure.code !== null && ALREADY_HANDLED_CODES.includes(failure.code)
}
