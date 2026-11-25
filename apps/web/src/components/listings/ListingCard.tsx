import { Link } from '@tanstack/react-router'
import { PriceTag } from '#/components/marketplace/PriceTag'
import { ShippingCost } from '#/components/marketplace/ShippingCost'
import { CONDITION_LABEL } from '#/lib/marketplace/labels'
import type { Listing } from '#/lib/marketplace/types'
import { ROUTES } from '#/lib/site'

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <li>
      <Link
        to={ROUTES.listing}
        params={{ id: listing.id }}
        className="flex h-full flex-col gap-6 rounded-lg border bg-card p-5 outline-none hover:border-input focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <div>
          <h3 className="font-display text-xl leading-snug font-bold text-balance">
            {listing.title}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {CONDITION_LABEL[listing.condition]}
          </p>
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2">
          <PriceTag
            minorUnits={listing.priceMinorUnits}
            currency={listing.currency}
          />
          <span className="text-sm text-muted-foreground">
            <ShippingCost
              minorUnits={listing.shippingMinorUnits}
              currency={listing.currency}
            />
          </span>
        </div>
      </Link>
    </li>
  )
}
