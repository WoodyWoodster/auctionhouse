import { useState } from 'react'
import { Button } from '#/components/ui/button'
import { formatDateTime } from '@auctionhouse/api-client'
import { useFocusRequest } from '#/lib/forms/use-focus-request'
import {
  PAYOUT_ACTION,
  PAYOUT_ACTION_DETAILS,
  type PayoutAction,
} from '#/lib/marketplace/admin-actions'
import type { HeldPayout } from '@auctionhouse/api-client'
import { formatMoney } from '@auctionhouse/api-client'
import { ConfirmPayoutAction } from './ConfirmPayoutAction'

const ACTIONS = Object.values(PAYOUT_ACTION)

interface HeldPayoutCardProps {
  payout: HeldPayout
  onResolved: (notice: string) => void
}

export function HeldPayoutCard({ payout, onResolved }: HeldPayoutCardProps) {
  const [action, setAction] = useState<PayoutAction | null>(null)
  const actions = useFocusRequest<HTMLDivElement>()

  function cancel() {
    setAction(null)
    actions.requestFocus()
  }

  return (
    <li className="flex flex-col gap-2 border-b p-3 text-sm last:border-b-0">
      <p className="font-bold tabular-nums">
        {formatMoney(payout.amountMinorUnits, payout.currency)} held from{' '}
        {payout.sellerName}
      </p>
      <dl className="flex flex-wrap gap-x-6 gap-y-1 text-muted-foreground">
        <div className="flex gap-1.5">
          <dt>Buyer</dt>
          <dd className="text-foreground">{payout.buyerName}</dd>
        </div>
        <div className="flex gap-1.5">
          <dt>Seller</dt>
          <dd className="text-foreground">{payout.sellerName}</dd>
        </div>
        {payout.problemReportedAt === null ? null : (
          <div className="flex gap-1.5">
            <dt>Reported</dt>
            <dd className="text-foreground tabular-nums">
              <time dateTime={payout.problemReportedAt}>
                {formatDateTime(payout.problemReportedAt)}
              </time>
            </dd>
          </div>
        )}
        <div className="flex gap-1.5">
          <dt>Sale</dt>
          <dd className="font-mono text-xs break-all text-foreground">
            {payout.subOrderId}
          </dd>
        </div>
      </dl>
      {payout.problemDescription === null ? (
        <p className="text-muted-foreground">The buyer gave no description.</p>
      ) : (
        <>
          <p className="text-muted-foreground">What the buyer wrote</p>
          <blockquote className="max-w-prose border-l-2 pl-3 break-words whitespace-pre-wrap">
            {payout.problemDescription}
          </blockquote>
        </>
      )}
      {action === null ? (
        <div
          ref={actions.targetRef}
          tabIndex={-1}
          role="group"
          aria-label={`Actions for the held payout to ${payout.sellerName}`}
          className="flex flex-wrap gap-2 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {ACTIONS.map((candidate) => (
            <Button
              key={candidate}
              variant="outline"
              onClick={() => setAction(candidate)}
              aria-expanded={false}
            >
              {PAYOUT_ACTION_DETAILS[candidate].trigger}
            </Button>
          ))}
        </div>
      ) : (
        <ConfirmPayoutAction
          payout={payout}
          action={action}
          onCancel={cancel}
          onResolved={onResolved}
        />
      )}
    </li>
  )
}
