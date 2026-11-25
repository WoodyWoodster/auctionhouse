import type { Seller } from '@auctionhouse/api-client'
import { PayoutSetupButton } from './PayoutSetupButton'

export function PayoutStatus({ seller }: { seller: Seller }) {
  return (
    <section
      aria-labelledby="payouts-heading"
      className="rounded-lg border bg-card p-5"
    >
      <h2
        id="payouts-heading"
        className="font-display text-xl font-bold tracking-tight"
      >
        Payouts
      </h2>
      {seller.payoutsActive ? (
        <p className="mt-2 max-w-prose">
          Payouts are active. You can publish listings, and Stripe pays you
          when a buyer confirms delivery.
        </p>
      ) : (
        <>
          <p className="mt-2 mb-4 max-w-prose">
            Payouts are not set up yet. You can save drafts now, but you
            cannot publish a listing until Stripe has your payout details.
          </p>
          <PayoutSetupButton
            label={
              seller.hasStartedPayoutSetup
                ? 'Continue payout setup'
                : 'Set up payouts'
            }
          />
        </>
      )}
    </section>
  )
}
