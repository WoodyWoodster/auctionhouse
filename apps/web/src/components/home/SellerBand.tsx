import { Link } from '@tanstack/react-router'
import { formatMoney } from '@auctionhouse/api-client'
import { Currency, PROBLEM_WINDOW_DAYS } from '@auctionhouse/domain'
import { Button } from '#/components/ui/button'
import {
  SELLER_FEE_PERCENT,
  STANDARD_SELLER_FEE,
} from '#/lib/marketplace/seller-fee'
import { ROUTES } from '#/lib/site'

const FEE_MINIMUM = formatMoney(
  STANDARD_SELLER_FEE.minimumMinorUnits,
  Currency.USD,
)

const HEADING_ID = 'sell-heading'

export function SellerBand() {
  return (
    <section
      aria-labelledby={HEADING_ID}
      className="flex flex-col gap-x-16 gap-y-5 rounded-lg bg-surface p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:p-10"
    >
      <div className="max-w-2xl">
        <h2 id={HEADING_ID} className="type-title-xl">
          <span className="block sm:inline">
            Sell for one {SELLER_FEE_PERCENT}% fee.
          </span>{' '}
          <span className="block sm:inline">No listing fee.</span>
        </h2>
        <p className="mt-2 text-muted-foreground">
          List for free and pay only when you sell: {SELLER_FEE_PERCENT}% of
          the item price plus shipping, with a {FEE_MINIMUM} minimum. You are
          paid once the buyer confirms delivery, or {PROBLEM_WINDOW_DAYS} days
          after the order arrives.
        </p>
      </div>
      <Button asChild size="lg" className="self-start lg:self-center">
        <Link to={ROUTES.sell}>See how selling works</Link>
      </Button>
    </section>
  )
}
