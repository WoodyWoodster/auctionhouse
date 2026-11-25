import { Link } from '@tanstack/react-router'
import { PriceTag } from '#/components/marketplace/PriceTag'
import { ShippingCost } from '#/components/marketplace/ShippingCost'
import type { GradedListing } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import { ListingCardPhoto } from './ListingCardPhoto'

interface ListingCardProps {
  listing: GradedListing
  reservePhotoSpace: boolean
}

export function ListingCard({ listing, reservePhotoSpace }: ListingCardProps) {
  return (
    <li>
      <Link
        to={ROUTES.listing}
        params={{ id: listing.id }}
        className="group/card flex h-full flex-col gap-3 rounded-xl"
      >
        <ListingCardPhoto
          photo={listing.images[0]}
          reserveSpace={reservePhotoSpace}
        />
        <div className="flex flex-1 flex-col px-0.5">
          <h3 className="order-2 mt-1.5 line-clamp-2 text-[0.9375rem] leading-snug font-medium text-pretty underline-offset-4 group-hover/card:underline">
            {listing.title}
          </h3>
          <p className="order-1">
            <PriceTag
              minorUnits={listing.priceMinorUnits}
              currency={listing.currency}
            />
          </p>
          <p
            className={cn(
              'order-3 mt-1.5 text-sm',
              listing.shippingMinorUnits === 0
                ? 'font-semibold text-primary'
                : 'text-muted-foreground',
            )}
          >
            <ShippingCost
              minorUnits={listing.shippingMinorUnits}
              currency={listing.currency}
              prefixed
            />
          </p>
          <p className="order-4 mt-2">
            <span className="inline-flex rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
              {listing.conditionLabel}
            </span>
          </p>
        </div>
      </Link>
    </li>
  )
}
