import { Link } from '@tanstack/react-router'
import { InitialAvatar } from '#/components/marketplace/InitialAvatar'
import { CART_CURRENCY } from '#/lib/marketplace/cart'
import { formatMoney } from '@auctionhouse/api-client'
import type { CartGroup, CartItem } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { CartItemRow } from './CartItemRow'
import { itemCountLabel } from './count-label'

const FOOTER_CLASS =
  'flex items-baseline justify-between gap-4 border-t px-4 py-3 type-small text-muted-foreground sm:px-6'

interface CartSellerGroupProps {
  group: CartGroup
  focusRequestFor: (listingId: string) => number | null
  onRemoved: (item: CartItem) => void
}

export function CartSellerGroup({
  group,
  focusRequestFor,
  onRemoved,
}: CartSellerGroupProps) {
  const headingId = `cart-seller-${group.sellerId}`
  const hasBuyableItems = group.items.some((item) => item.purchasable)

  return (
    <section aria-labelledby={headingId}>
      <div className="flex min-h-12 items-center gap-3 border-b bg-surface px-4 py-2 sm:px-6">
        <InitialAvatar name={group.sellerName} size="small" />
        <h2 id={headingId} className="min-w-0 truncate type-title-sm">
          <Link
            to={ROUTES.shop}
            params={{ id: group.sellerId }}
            className="rounded-sm underline-offset-4 hover:underline"
          >
            {group.sellerName}
          </Link>
        </h2>
        <p className="ml-auto shrink-0 type-small text-muted-foreground">
          {itemCountLabel(group.items.length)}
        </p>
      </div>
      <ul className="divide-y">
        {group.items.map((item) => (
          <CartItemRow
            key={item.listing.id}
            item={item}
            focusRequest={focusRequestFor(item.listing.id)}
            onRemoved={onRemoved}
          />
        ))}
      </ul>
      {hasBuyableItems ? (
        <p className={FOOTER_CLASS}>
          <span className="min-w-0">Shipping from {group.sellerName}</span>
          <span className="shrink-0 text-foreground tabular-nums">
            {group.shippingMinorUnits === 0
              ? 'Free'
              : formatMoney(group.shippingMinorUnits, CART_CURRENCY)}
          </span>
        </p>
      ) : (
        <p className={FOOTER_CLASS}>
          Nothing from this seller can be bought right now.
        </p>
      )}
    </section>
  )
}
