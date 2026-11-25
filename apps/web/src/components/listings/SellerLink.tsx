import { Link } from '@tanstack/react-router'
import { StoreIcon } from 'lucide-react'
import { RatingSummary } from '#/components/marketplace/RatingSummary'
import type { Shop } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'

export function SellerLink({ shop }: { shop: Shop }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <StoreIcon aria-hidden="true" className="size-4 shrink-0" />
      <span>
        Sold by{' '}
        <Link
          to={ROUTES.shop}
          params={{ id: shop.id }}
          className="rounded-sm font-semibold text-foreground underline underline-offset-4"
        >
          {shop.displayName}
        </Link>
        .
      </span>
      <RatingSummary summary={shop.reviews} />
    </p>
  )
}
