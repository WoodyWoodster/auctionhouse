import { type CartGroup, formatMoney } from '@auctionhouse/api-client'
import { Link } from 'expo-router'
import { Fragment } from 'react'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { InitialAvatar } from '@/components/ui/initial-avatar'
import { Separator } from '@/components/ui/separator'
import {
  CONTROL_HEIGHT,
  HAIRLINE,
  ICON_SIZE,
  LAYOUT,
  SPACE,
} from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { CartItemRow } from './cart-item-row'
import { CART_CURRENCY } from './cart-messages'
import { itemCountLabel } from './count-label'

const FREE_SHIPPING = 'Free'

function SellerHeader({ group }: { group: CartGroup }) {
  const theme = useTheme()
  const itemCount = itemCountLabel(group.items.length)
  return (
    <Link href={{ pathname: '/shop/[id]', params: { id: group.sellerId } }} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${group.sellerName}, ${itemCount}. Open shop`}
      >
        {({ pressed }) => (
          <View
            style={{
              minHeight: CONTROL_HEIGHT.lg,
              flexDirection: 'row',
              alignItems: 'center',
              gap: SPACE.sm,
              paddingHorizontal: LAYOUT.panelPadding,
              paddingVertical: SPACE.sm,
              borderBottomWidth: HAIRLINE,
              borderBottomColor: theme.border,
              backgroundColor: pressed ? theme.secondary : theme.surface,
            }}
          >
            <InitialAvatar name={group.sellerName} size="sm" />
            <AppText
              variant="titleSm"
              accessibilityRole="text"
              numberOfLines={1}
              style={{ flex: 1 }}
            >
              {group.sellerName}
            </AppText>
            <AppText variant="small" tone="muted" tabular>
              {itemCount}
            </AppText>
            <Icon name="chevron" size={ICON_SIZE.sm} color={theme.subtle} />
          </View>
        )}
      </Pressable>
    </Link>
  )
}

function ShippingLine({ group }: { group: CartGroup }) {
  const amount =
    group.shippingMinorUnits === 0
      ? FREE_SHIPPING
      : formatMoney(group.shippingMinorUnits, CART_CURRENCY)
  const label = `Shipping from ${group.sellerName}`
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${amount}`}
      style={{
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        gap: SPACE.lg,
      }}
    >
      <AppText variant="small" tone="muted" style={{ flexShrink: 1 }}>
        {label}
      </AppText>
      <AppText variant="small" tabular>
        {amount}
      </AppText>
    </View>
  )
}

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
  const hasBuyableItems = group.items.some((item) => item.purchasable)
  return (
    <View>
      <SellerHeader group={group} />
      {group.items.map((item) => (
        <Fragment key={item.listing.id}>
          <CartItemRow
            item={item}
            isRemoving={removingListingId === item.listing.id}
            onRemove={onRemove}
          />
          <Separator />
        </Fragment>
      ))}
      <View
        style={{
          paddingHorizontal: LAYOUT.panelPadding,
          paddingVertical: SPACE.md,
        }}
      >
        {hasBuyableItems ? (
          <ShippingLine group={group} />
        ) : (
          <AppText variant="small" tone="muted">
            Nothing from this seller can be bought right now.
          </AppText>
        )}
      </View>
    </View>
  )
}
