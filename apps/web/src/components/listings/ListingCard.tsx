import { Link } from '@tanstack/react-router'
import { PriceTag } from '#/components/marketplace/PriceTag'
import { ShippingCost } from '#/components/marketplace/ShippingCost'
import { CONDITION_LABEL } from '#/lib/marketplace/labels'
import type { Listing } from '#/lib/marketplace/types'
import { ROUTES } from '#/lib/site'
import { ListingCardPhoto } from './ListingCardPhoto'

interface ListingCardProps {
  listing: Listing
  reservePhotoSpace: boolean
}

export function ListingCard({ listing, reservePhotoSpace }: ListingCardProps) {
  return (
    <li>
      <Link
        to={ROUTES.listing}
        params={{ id: listing.id }}
        className="flex h-full flex-col overflow-hidden rounded-lg border bg-card outline-none hover:border-input focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ListingCardPhoto
          photo={listing.images[0]}
          reserveSpace={reservePhotoSpace}
        />
        <div className="flex flex-1 flex-col gap-6 p-5">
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
        </div>
      </Link>
    </li>
  )
}
