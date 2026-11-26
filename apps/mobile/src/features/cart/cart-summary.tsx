import type { Cart } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AmountList } from '@/components/marketplace/amount-list'
import { BuyerReassurance } from '@/components/marketplace/buyer-reassurance'
import { AppText } from '@/components/ui/app-text'
import { Card } from '@/components/ui/card'
import { Icon, type IconName } from '@/components/ui/icon'
import { Separator } from '@/components/ui/separator'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { CART_CURRENCY } from './cart-messages'
import {
  itemCountLabel,
  packageCountLabel,
  sellerCountLabel,
} from './count-label'

const SECURE_CHECKOUT = 'Safe, encrypted checkout'
const NOTHING_TO_BUY =
  'Nothing in your cart can be bought right now. Remove the unavailable items or add something else.'

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0)
}

function fulfilmentNote(sellerCount: number): string {
  return sellerCount > 1
    ? `One payment for ${sellerCountLabel(sellerCount)}. Each seller ships their own package.`
    : 'One payment. The seller ships your order.'
}

function unavailableNote(count: number): string {
  return `${itemCountLabel(count)} in your cart cannot be bought right now and ${count === 1 ? 'is' : 'are'} not in this total.`
}

function SummaryNote({ icon, text }: { icon: IconName; text: string }) {
  const theme = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.sm }}>
      <View style={{ paddingTop: SPACE.xxs }}>
        <Icon name={icon} color={theme.mutedForeground} />
      </View>
      <AppText variant="ui" tone="muted" style={{ flex: 1 }}>
        {text}
      </AppText>
    </View>
  )
}

export function CartSummary({ cart }: { cart: Cart }) {
  const hasBuyableItems = cart.purchasableCount > 0
  const unavailableCount = cart.itemCount - cart.purchasableCount
  const shippingSellerCount = cart.groups.filter((group) =>
    group.items.some((item) => item.purchasable),
  ).length

  return (
    <Card style={{ gap: SPACE.lg }}>
      <AppText variant="titleMd">Order summary</AppText>
      <View style={{ gap: SPACE.sm }}>
        <AmountList
          currency={CART_CURRENCY}
          rows={[
            {
              label: `Items (${cart.purchasableCount})`,
              minorUnits: sum(cart.groups.map((group) => group.itemsMinorUnits)),
            },
            {
              label: `Shipping (${packageCountLabel(shippingSellerCount)})`,
              minorUnits: sum(cart.groups.map((group) => group.shippingMinorUnits)),
            },
            { label: 'Total', minorUnits: cart.totalMinorUnits, isTotal: true },
          ]}
        />
        {unavailableCount === 0 ? null : (
          <AppText variant="small" tone="muted">
            {unavailableNote(unavailableCount)}
          </AppText>
        )}
      </View>
      <Separator />
      <View style={{ gap: SPACE.md }}>
        <BuyerReassurance />
        <SummaryNote
          icon="delivered"
          text={hasBuyableItems ? fulfilmentNote(shippingSellerCount) : NOTHING_TO_BUY}
        />
        {hasBuyableItems ? <SummaryNote icon="lock" text={SECURE_CHECKOUT} /> : null}
      </View>
    </Card>
  )
}
