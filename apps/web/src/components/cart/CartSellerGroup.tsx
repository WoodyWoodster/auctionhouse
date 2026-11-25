import { StoreIcon } from 'lucide-react'
import { AmountList } from '#/components/marketplace/AmountList'
import { CART_CURRENCY } from '#/lib/marketplace/cart'
import type { CartGroup, CartItem } from '@auctionhouse/api-client'
import { CartItemRow } from './CartItemRow'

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
    <section
      aria-labelledby={headingId}
      className="rounded-2xl border bg-card px-5 pt-5 pb-4 shadow-control sm:px-6"
    >
      <h2
        id={headingId}
        className="flex items-center gap-2 font-display text-lg font-bold tracking-tight"
      >
        <StoreIcon
          aria-hidden="true"
          className="size-5 shrink-0 text-muted-foreground"
        />
        <span>
          <span className="font-sans text-sm font-normal tracking-normal text-muted-foreground">
            Sold by{' '}
          </span>
          {group.sellerName}
        </span>
      </h2>
      <ul className="mt-3 divide-y border-y">
        {group.items.map((item) => (
          <CartItemRow
            key={item.listing.id}
            item={item}
            focusRequest={focusRequestFor(item.listing.id)}
            onRemoved={onRemoved}
          />
        ))}
      </ul>
      <div className="mt-4 flex justify-end">
        {hasBuyableItems ? (
          <AmountList
            currency={CART_CURRENCY}
            className="w-full sm:w-64"
            rows={[
              { label: 'Items', minorUnits: group.itemsMinorUnits },
              { label: 'Shipping', minorUnits: group.shippingMinorUnits },
            ]}
          />
        ) : (
          <p className="text-sm text-muted-foreground">
            Nothing from this seller can be bought right now.
          </p>
        )}
      </div>
    </section>
  )
}
