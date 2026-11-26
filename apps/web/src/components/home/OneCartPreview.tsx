import { Link } from '@tanstack/react-router'
import { formatMoney } from '@auctionhouse/api-client'
import type { GradedListing } from '@auctionhouse/api-client'
import { Thumbnail } from '#/components/common/Thumbnail'
import { ShippingCost } from '#/components/marketplace/ShippingCost'
import { displayImage, PHOTO_LAYOUT } from '#/lib/marketplace/photo-display'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'

const PREVIEW_SIZE = 3
const MIN_SELLERS = 2

function pickFromDifferentSellers(
  listings: readonly GradedListing[],
): GradedListing[] {
  const picked = new Map<string, GradedListing>()
  for (const listing of listings) {
    if (listing.images.length > 0 && !picked.has(listing.sellerId)) {
      picked.set(listing.sellerId, listing)
    }
    if (picked.size === PREVIEW_SIZE) {
      break
    }
  }
  return Array.from(picked.values())
}

interface OneCartPreviewProps {
  listings: readonly GradedListing[]
  className?: string
}

export function OneCartPreview({ listings, className }: OneCartPreviewProps) {
  const picks = pickFromDifferentSellers(listings)
  const [first] = picks
  if (first === undefined || picks.length < MIN_SELLERS) {
    return null
  }
  const total = picks.reduce(
    (sum, listing) => sum + listing.priceMinorUnits + listing.shippingMinorUnits,
    0,
  )

  return (
    <figure
      className={cn('hidden rounded-lg border bg-card lg:block', className)}
    >
      <figcaption className="flex items-baseline justify-between gap-3 border-b px-4 py-3">
        <span className="type-ui font-semibold">
          {picks.length} sellers. One payment.
        </span>
        <span className="type-small text-subtle">Example cart</span>
      </figcaption>
      <ul className="divide-y px-4">
        {picks.map((listing) => (
          <li key={listing.id}>
            <Link
              to={ROUTES.listing}
              params={{ id: listing.id }}
              className="group/row flex items-center gap-3 rounded-sm py-1.5"
            >
              <Thumbnail
                image={displayImage(
                  listing.images[0],
                  PHOTO_LAYOUT.cartPreview,
                )}
                className="w-10 shrink-0 rounded-md"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate type-ui underline-offset-2 group-hover/row:underline">
                  {listing.title}
                </span>
                <span className="block type-small text-muted-foreground">
                  <ShippingCost
                    minorUnits={listing.shippingMinorUnits}
                    currency={listing.currency}
                    prefixed
                  />
                </span>
              </span>
              <span className="type-ui font-medium tabular-nums">
                {formatMoney(listing.priceMinorUnits, listing.currency)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="flex items-baseline justify-between gap-3 border-t px-4 py-3">
        <span className="type-ui text-muted-foreground">
          Total with shipping
        </span>
        <span className="type-price-md">
          {formatMoney(total, first.currency)}
        </span>
      </p>
    </figure>
  )
}
