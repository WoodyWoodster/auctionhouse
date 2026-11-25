import { Link } from '@tanstack/react-router'
import type { Shop } from '#/lib/marketplace/types'
import { ROUTES } from '#/lib/site'

export function SellerLink({ shop }: { shop: Shop }) {
  return (
    <p>
      Sold by{' '}
      <Link
        to={ROUTES.shop}
        params={{ id: shop.id }}
        className="rounded-sm font-medium underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {shop.displayName}
      </Link>
    </p>
  )
}
