import { AUTO_DELIVERY_DAYS, PROBLEM_WINDOW_DAYS } from '@auctionhouse/domain'
import { SITE } from '#/lib/site'
import { LandingSection } from './LandingSection'
import { SELLER_TERMS } from './seller-terms'

const RULES = [
  {
    event: 'The buyer confirms delivery',
    payout: 'You are paid straight away.',
  },
  {
    event: 'The carrier reports the parcel delivered',
    payout: `You are paid ${SELLER_TERMS.problemWindow} later.`,
  },
  {
    event: 'Neither happens',
    payout: `The order counts as delivered ${SELLER_TERMS.autoDelivery} after you ship, and you are paid ${SELLER_TERMS.problemWindow} after that: ${AUTO_DELIVERY_DAYS + PROBLEM_WINDOW_DAYS} days after shipping at the latest.`,
  },
] as const

export function PayoutRules() {
  return (
    <LandingSection
      headingId="payout-rules-heading"
      title="When you are paid"
      lede={`${SITE.name} holds the buyer's payment until the order is delivered, then releases your payout through Stripe. Whichever of these comes first decides the day.`}
    >
      <dl className="border-b">
        {RULES.map((rule) => (
          <div
            key={rule.event}
            className="grid gap-x-8 gap-y-1 border-t py-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
          >
            <dt className="font-medium">{rule.event}</dt>
            <dd className="text-muted-foreground">{rule.payout}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 flex max-w-prose flex-col gap-3">
        <p>
          A buyer can report a problem within {SELLER_TERMS.problemWindow} of
          delivery. A report pauses your payout while {SITE.name} staff review
          it, and they either release the payout to you or refund the buyer.
        </p>
        <p className="text-muted-foreground">
          This is slower than marketplaces that pay before delivery. It is also
          why a buyer can trust a shop they have not bought from before.
        </p>
      </div>
    </LandingSection>
  )
}
