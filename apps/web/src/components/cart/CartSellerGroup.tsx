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
      className="rounded-lg border bg-card p-5"
    >
      <h2 id={headingId} className="font-display text-xl font-bold">
        <span className="font-sans text-sm font-normal text-muted-foreground">
          Sold by{' '}
        </span>
        {group.sellerName}
      </h2>
      <ul className="mt-2 divide-y border-b">
        {group.items.map((item) => (
          <CartItemRow
            key={item.listing.id}
            item={item}
            focusRequest={focusRequestFor(item.listing.id)}
            onRemoved={onRemoved}
          />
        ))}
      </ul>
      <div className="mt-4">
        {hasBuyableItems ? (
          <AmountList
            currency={CART_CURRENCY}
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
