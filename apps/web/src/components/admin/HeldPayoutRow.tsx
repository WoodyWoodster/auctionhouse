import { HeldPayoutReason } from '@auctionhouse/domain'
import { useState } from 'react'
import { Button } from '#/components/ui/button'
import { useFocusRequest } from '#/lib/forms/use-focus-request'
import {
  PAYOUT_ACTION,
  PAYOUT_ACTION_DETAILS,
  type PayoutAction,
} from '#/lib/marketplace/admin-actions'
import type { HeldPayout } from '@auctionhouse/api-client'
import {
  HELD_PAYOUT_REASON_LABEL,
  formatMoney,
} from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'
import {
  CELL_CLASS,
  ExpansionRow,
  NUMBER_CELL_CLASS,
  QUOTE_CLASS,
  SECONDARY_TEXT_CLASS,
} from './AdminTable'
import { AdminTime } from './AdminTime'
import { ConfirmPayoutAction } from './ConfirmPayoutAction'

export const HELD_PAYOUT_COLUMNS = [
  { label: 'Held', isNumber: true },
  { label: 'Sale' },
  { label: 'Reason' },
  { label: 'Since' },
  { label: 'Action' },
] as const

const ACTIONS = Object.values(PAYOUT_ACTION)

interface HeldPayoutRowProps {
  payout: HeldPayout
  onResolved: (notice: string) => void
}

export function HeldPayoutRow({ payout, onResolved }: HeldPayoutRowProps) {
  const [action, setAction] = useState<PayoutAction | null>(null)
  const actions = useFocusRequest<HTMLDivElement>()
  const heldSince =
    payout.reason === HeldPayoutReason.SellerSuspended
      ? payout.deliveredAt
      : payout.problemReportedAt

  function cancel() {
    setAction(null)
    actions.requestFocus()
  }

  return (
    <>
      <tr>
        <td className={cn(NUMBER_CELL_CLASS, 'w-px font-semibold whitespace-nowrap')}>
          {formatMoney(payout.amountMinorUnits, payout.currency)}
        </td>
        <th scope="row" className={cn(CELL_CLASS, 'w-1/4 text-left font-normal')}>
          <span className="font-medium">{payout.sellerName}</span>
          <span className={cn(SECONDARY_TEXT_CLASS, 'mt-1 block')}>
            Buyer: {payout.buyerName}
          </span>
          <span className="mt-1 block font-mono text-xs break-all text-muted-foreground">
            <span className="sr-only">Sale </span>
            {payout.subOrderId}
          </span>
        </th>
        <td className={CELL_CLASS}>
          <span className="font-medium">
            {HELD_PAYOUT_REASON_LABEL[payout.reason]}
          </span>
          {payout.reason === HeldPayoutReason.SellerSuspended ? (
            <p className={cn(SECONDARY_TEXT_CLASS, 'mt-1')}>
              Delivered with no problem reported. It is paid automatically if
              the suspension is lifted.
            </p>
          ) : payout.problemDescription === null ? (
            <p className={cn(SECONDARY_TEXT_CLASS, 'mt-1')}>
              The buyer gave no description.
            </p>
          ) : (
            <blockquote className={cn(QUOTE_CLASS, 'mt-2')}>
              {payout.problemDescription}
            </blockquote>
          )}
        </td>
        <td className={cn(CELL_CLASS, 'w-px')}>
          {heldSince === null ? (
            <span className={SECONDARY_TEXT_CLASS}>Not recorded</span>
          ) : (
            <AdminTime value={heldSince} />
          )}
        </td>
        <td className={cn(CELL_CLASS, 'w-px')}>
          {action === null ? (
            <div
              ref={actions.targetRef}
              tabIndex={-1}
              role="group"
              aria-label={`Actions for the held payout to ${payout.sellerName}`}
              className="flex gap-2 rounded-sm"
            >
              {ACTIONS.map((candidate) => (
                <Button
                  key={candidate}
                  variant="outline"
                  size="sm"
                  onClick={() => setAction(candidate)}
                  aria-expanded={false}
                >
                  {PAYOUT_ACTION_DETAILS[candidate].trigger}
                </Button>
              ))}
            </div>
          ) : (
            <span className="font-medium whitespace-nowrap">
              {PAYOUT_ACTION_DETAILS[action].trigger}
            </span>
          )}
        </td>
      </tr>
      {action === null ? null : (
        <ExpansionRow columnCount={HELD_PAYOUT_COLUMNS.length}>
          <ConfirmPayoutAction
            payout={payout}
            action={action}
            onCancel={cancel}
            onResolved={onResolved}
          />
        </ExpansionRow>
      )}
    </>
  )
}
