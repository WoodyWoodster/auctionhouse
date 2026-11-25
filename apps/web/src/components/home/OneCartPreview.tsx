import { Link } from '@tanstack/react-router'
import { LockKeyholeIcon } from 'lucide-react'
import { formatMoney } from '@auctionhouse/api-client'
import type { GradedListing } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'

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

export function OneCartPreview({
  listings,
}: {
  listings: readonly GradedListing[]
}) {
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
    <figure className="hidden rounded-2xl border bg-card p-5 shadow-raised lg:block">
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="font-display text-xl font-bold tracking-tight">
          {picks.length} sellers, one payment
        </span>
        <span className="text-sm text-muted-foreground">For example</span>
      </figcaption>
      <ul className="mt-4 divide-y border-y">
        {picks.map((listing) => (
          <li key={listing.id}>
            <Link
              to={ROUTES.listing}
              params={{ id: listing.id }}
              className="group/row flex items-center gap-3 rounded-md py-3"
            >
              <img
                src={listing.images[0]?.url}
                alt=""
                loading="lazy"
                decoding="async"
                className="aspect-square w-14 shrink-0 rounded-lg border bg-muted object-cover"
              />
              <span className="line-clamp-2 min-w-0 flex-1 text-sm leading-snug font-medium underline-offset-4 group-hover/row:underline">
                {listing.title}
              </span>
              <span className="text-sm font-bold">
                {formatMoney(listing.priceMinorUnits, listing.currency)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex items-baseline justify-between gap-3">
        <span className="text-sm text-muted-foreground">
          Total with shipping
        </span>
        <span className="text-2xl font-bold tracking-tight">
          {formatMoney(total, first.currency)}
        </span>
      </p>
      <p className="mt-4 flex items-center gap-2 rounded-lg bg-primary-soft px-3 py-2.5 text-sm font-medium">
        <LockKeyholeIcon aria-hidden="true" className="size-4 text-primary" />
        Paid once, on a page hosted by Stripe
      </p>
    </figure>
  )
}
