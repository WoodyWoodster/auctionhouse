import { Link } from '@tanstack/react-router'
import { PriceTag } from '#/components/marketplace/PriceTag'
import { ShippingCost } from '#/components/marketplace/ShippingCost'
import type { GradedListing } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { ListingCardPhoto } from './ListingCardPhoto'

export function ListingCard({ listing }: { listing: GradedListing }) {
  return (
    <li className="min-w-0">
      <Link
        to={ROUTES.listing}
        params={{ id: listing.id }}
        className="group/card flex flex-col rounded-lg"
      >
        <ListingCardPhoto photo={listing.images[0]} />
        <div className="mt-2.5 flex flex-col">
          <h3 className="order-2 mt-1 line-clamp-2 type-ui font-normal break-words underline-offset-2 group-hover/card:underline">
            {listing.title}
          </h3>
          <p className="order-1">
            <PriceTag
              minorUnits={listing.priceMinorUnits}
              currency={listing.currency}
            />
          </p>
          <p className="order-3 mt-1 type-small text-muted-foreground">
            {listing.conditionLabel}
            <span aria-hidden="true"> · </span>
            <span className="whitespace-nowrap">
              <ShippingCost
                minorUnits={listing.shippingMinorUnits}
                currency={listing.currency}
                prefixed
              />
            </span>
          </p>
        </div>
      </Link>
    </li>
  )
}
