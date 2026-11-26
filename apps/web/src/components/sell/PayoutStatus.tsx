import { CircleCheckIcon } from 'lucide-react'
import { PAYOUT_TIMING_SHORT } from '#/lib/marketplace/seller-setup'

export function PayoutStatus() {
  return (
    <p className="flex items-start gap-2 type-ui text-muted-foreground">
      <CircleCheckIcon
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-success"
      />
      <span>
        <span className="font-medium text-foreground">Payouts are active.</span>{' '}
        {PAYOUT_TIMING_SHORT}
      </span>
    </p>
  )
}
