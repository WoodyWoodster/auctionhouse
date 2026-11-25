import { CircleCheckIcon } from 'lucide-react'
import { PAYOUT_TIMING_SHORT } from '#/lib/marketplace/seller-setup'

export function PayoutStatus() {
  return (
    <section
      aria-labelledby="payouts-heading"
      className="flex items-start gap-3 rounded-2xl bg-primary-soft p-4 sm:px-5"
    >
      <CircleCheckIcon
        aria-hidden="true"
        className="mt-0.5 size-5 shrink-0 text-primary"
      />
      <div className="text-[0.9375rem] leading-snug">
        <h2 id="payouts-heading" className="font-bold">
          Payouts are active
        </h2>
        <p className="mt-1 max-w-prose">{PAYOUT_TIMING_SHORT}</p>
      </div>
    </section>
  )
}
