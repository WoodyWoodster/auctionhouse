import type { CartGroup } from '@auctionhouse/api-client'
import { Link } from 'expo-router'
import { Fragment } from 'react'
import { Pressable, View } from 'react-native'
import { AmountList } from '@/components/marketplace/amount-list'
import { AppText } from '@/components/ui/app-text'
import { Card } from '@/components/ui/card'
import { Icon } from '@/components/ui/icon'
import { Separator } from '@/components/ui/separator'
import { MIN_TOUCH_TARGET, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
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
  const theme = useTheme()
  const hasBuyableItems = group.items.some((item) => item.purchasable)
  return (
    <Card style={{ gap: 0 }}>
      <Link href={{ pathname: '/shop/[id]', params: { id: group.sellerId } }} asChild>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Sold by ${group.sellerName}. Open shop`}
          style={{
            minHeight: MIN_TOUCH_TARGET,
            flexDirection: 'row',
            alignItems: 'center',
            gap: SPACE.sm,
          }}
        >
          <Icon name="store" color={theme.mutedForeground} />
          <AppText variant="heading" accessibilityRole="text" style={{ flex: 1 }}>
            <AppText variant="small" tone="muted">
              Sold by{' '}
            </AppText>
            {group.sellerName}
          </AppText>
          <Icon name="chevron" color={theme.mutedForeground} />
        </Pressable>
      </Link>
      {group.items.map((item) => (
        <Fragment key={item.listing.id}>
          <Separator />
          <CartItemRow
            item={item}
            isRemoving={removingListingId === item.listing.id}
            onRemove={onRemove}
          />
        </Fragment>
      ))}
      <Separator />
      <View style={{ paddingTop: SPACE.md }}>
        {hasBuyableItems ? (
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
        ) : (
          <AppText variant="small" tone="muted">
            Nothing from this seller can be bought right now.
          </AppText>
        )}
      </View>
    </Card>
  )
}
