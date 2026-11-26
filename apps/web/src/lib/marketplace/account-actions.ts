import { MIN_STATEMENT_OF_REASONS_LENGTH } from '@auctionhouse/domain'
import { API_ERROR, type ApiFailure } from '@auctionhouse/api-client'
import type { AccountToReview } from '@auctionhouse/api-client'
import type { FieldValidator } from '#/lib/forms/use-form'
import { liftSuspension, suspendAccount } from './admin'
import type { ApiResult } from './api-client'
import { validateLiftNote, validateSuspensionReasons } from './validation'

export const ACCOUNT_ACTION = { suspend: 'suspend', lift: 'lift' } as const
export type AccountAction = (typeof ACCOUNT_ACTION)[keyof typeof ACCOUNT_ACTION]

interface AccountActionDetails {
  trigger: string
  fieldLabel: string
  hint: string
  submit: string
  submitting: string
  validate: FieldValidator
  send: (account: AccountToReview, text: string) => Promise<ApiResult<string>>
}

function counted(count: number, one: string, many: string): string {
  return count === 1 ? `1 ${one}` : `${count} ${many}`
}

async function describing<Value>(
  request: Promise<ApiResult<Value>>,
  describe: (value: Value) => string,
): Promise<ApiResult<string>> {
  const result = await request
  return result.ok ? { ok: true, value: describe(result.value) } : result
}

function suspend(
  account: AccountToReview,
  statementOfReasons: string,
): Promise<ApiResult<string>> {
  return describing(
    suspendAccount(account.userId, statementOfReasons),
    (result) =>
      [
        `${account.name} is suspended and signed out, and has been emailed the statement of reasons.`,
        `${counted(result.hiddenListings, 'listing', 'listings')} hidden.`,
        `${counted(result.refundedOrders, 'unshipped order', 'unshipped orders')} refunded.`,
        result.refundsPending === 0
          ? ''
          : `${counted(result.refundsPending, 'refund', 'refunds')} did not go through and will be retried every hour.`,
      ]
        .filter((sentence) => sentence !== '')
        .join(' '),
  )
}

function lift(
  account: AccountToReview,
  note: string,
): Promise<ApiResult<string>> {
  return describing(
    liftSuspension(account.userId, note),
    (result) =>
      `Suspension lifted. ${account.name} can sign in again and has been emailed. ${counted(result.restoredListings, 'listing is', 'listings are')} back on sale. Payouts held for the suspension are paid on the next hourly run.`,
  )
}

export const ACCOUNT_ACTION_DETAILS: Record<AccountAction, AccountActionDetails> =
  {
    [ACCOUNT_ACTION.suspend]: {
      trigger: 'Suspend',
      fieldLabel: 'Statement of reasons',
      hint: `Use at least ${MIN_STATEMENT_OF_REASONS_LENGTH} characters. This is emailed to the account holder, so say which rule was broken. Suspending signs them out straight away, hides their listings, refunds paid orders they have not shipped, and holds payouts that fall due.`,
      submit: 'Suspend account',
      submitting: 'Suspending…',
      validate: validateSuspensionReasons,
      send: suspend,
    },
    [ACCOUNT_ACTION.lift]: {
      trigger: 'Lift suspension',
      fieldLabel: 'Note for the record',
      hint: 'Say why the suspension is being lifted. The note is kept in the account history and is not sent to the account holder. Lifting lets them sign in again, puts back the listings the suspension hid, and lets held payouts go out.',
      submit: 'Lift suspension',
      submitting: 'Lifting…',
      validate: validateLiftNote,
      send: lift,
    },
  }

const ALREADY_HANDLED_CODES: readonly string[] = [
  API_ERROR.accountAlreadySuspended,
  API_ERROR.accountNotSuspended,
  API_ERROR.accountNotFound,
]

export function isAccountAlreadyHandled(failure: ApiFailure): boolean {
  return failure.code !== null && ALREADY_HANDLED_CODES.includes(failure.code)
}
