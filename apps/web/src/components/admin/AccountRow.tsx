import type { AccountToReview } from '@auctionhouse/api-client'
import { useState } from 'react'
import { Button } from '#/components/ui/button'
import { useFocusRequest } from '#/lib/forms/use-focus-request'
import {
  ACCOUNT_ACTION,
  ACCOUNT_ACTION_DETAILS,
  type AccountAction,
} from '#/lib/marketplace/account-actions'
import { cn } from '#/lib/utils'
import { AccountActionForm } from './AccountActionForm'
import {
  CELL_CLASS,
  ExpansionRow,
  NUMBER_CELL_CLASS,
  SECONDARY_TEXT_CLASS,
} from './AdminTable'
import { SuspensionSummary } from './SuspensionSummary'

export const ACCOUNT_COLUMNS = [
  { label: 'Account' },
  { label: 'Held messages', isNumber: true },
  { label: 'Removed listings', isNumber: true },
  { label: 'Suspension' },
  { label: 'Action' },
] as const

interface AccountRowProps {
  account: AccountToReview
  onResolved: (notice: string) => void
}

export function AccountRow({ account, onResolved }: AccountRowProps) {
  const [isActing, setIsActing] = useState(false)
  const trigger = useFocusRequest<HTMLButtonElement>()
  const action: AccountAction =
    account.suspension === null ? ACCOUNT_ACTION.suspend : ACCOUNT_ACTION.lift
  const details = ACCOUNT_ACTION_DETAILS[action]

  function cancel() {
    setIsActing(false)
    trigger.requestFocus()
  }

  function resolved(notice: string) {
    setIsActing(false)
    onResolved(notice)
  }

  return (
    <>
      <tr>
        <th scope="row" className={cn(CELL_CLASS, 'w-1/4 text-left font-normal')}>
          <span className="font-medium">{account.name}</span>
          <span className={cn(SECONDARY_TEXT_CLASS, 'mt-1 block break-all')}>
            {account.email}
          </span>
        </th>
        <td className={cn(NUMBER_CELL_CLASS, 'w-px')}>
          {account.heldMessages}
        </td>
        <td className={cn(NUMBER_CELL_CLASS, 'w-px')}>
          {account.removedListings}
        </td>
        <td className={CELL_CLASS}>
          <SuspensionSummary account={account} />
        </td>
        <td className={cn(CELL_CLASS, 'w-px')}>
          {account.staff ? (
            <span className={cn(SECONDARY_TEXT_CLASS, 'whitespace-nowrap')}>
              Staff account
            </span>
          ) : isActing ? (
            <span className="font-medium whitespace-nowrap">
              {details.trigger}
            </span>
          ) : (
            <Button
              ref={trigger.targetRef}
              variant={
                action === ACCOUNT_ACTION.suspend ? 'danger-outline' : 'outline'
              }
              size="sm"
              onClick={() => setIsActing(true)}
              aria-expanded={false}
              aria-label={`${details.trigger}: ${account.name}`}
            >
              {details.trigger}
            </Button>
          )}
        </td>
      </tr>
      {isActing ? (
        <ExpansionRow columnCount={ACCOUNT_COLUMNS.length}>
          <AccountActionForm
            account={account}
            action={action}
            onCancel={cancel}
            onResolved={resolved}
          />
        </ExpansionRow>
      ) : null}
    </>
  )
}
