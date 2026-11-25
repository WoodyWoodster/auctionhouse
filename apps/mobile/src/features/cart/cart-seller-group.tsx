import type { CartGroup } from '@auctionhouse/api-client'
import { Link } from 'expo-router'
import { Pressable } from 'react-native'
import { AmountList } from '@/components/marketplace/amount-list'
import { AppText } from '@/components/ui/app-text'
import { Card } from '@/components/ui/card'
import { MIN_TOUCH_TARGET } from '@/theme/tokens'
import { CartItemRow } from './cart-item-row'
import { CART_CURRENCY } from './cart-messages'

interface CartSellerGroupProps {
  group: CartGroup
  removingListingId: string | null
  onRemove: (listingId: string) => void
}

export function CartSellerGroup({
  group,
  removingListingId,
  onRemove,
}: CartSellerGroupProps) {
  return (
    <Card>
      <Link href={{ pathname: '/shop/[id]', params: { id: group.sellerId } }} asChild>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Sold by ${group.sellerName}. Open shop`}
          style={{ minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' }}
        >
          <AppText variant="caption" tone="muted">
            Sold by
          </AppText>
          <AppText variant="lead" style={{ fontWeight: '700' }}>
            {group.sellerName}
          </AppText>
        </Pressable>
      </Link>
      {group.items.map((item) => (
        <CartItemRow
          key={item.listing.id}
          item={item}
          isRemoving={removingListingId === item.listing.id}
          onRemove={onRemove}
        />
      ))}
      <AmountList
        currency={CART_CURRENCY}
        rows={[
          { label: 'Items', minorUnits: group.itemsMinorUnits },
          { label: 'Shipping', minorUnits: group.shippingMinorUnits },
          {
            label: `Subtotal for ${group.sellerName}`,
            minorUnits: group.itemsMinorUnits + group.shippingMinorUnits,
            isTotal: true,
          },
        ]}
      />
    </Card>
  )
}
