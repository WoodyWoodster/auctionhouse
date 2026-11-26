import type { Cart } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AmountList } from '@/components/marketplace/amount-list'
import { BuyerReassurance } from '@/components/marketplace/buyer-reassurance'
import { AppText } from '@/components/ui/app-text'
import { Card, CARD_TONE } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { SPACE } from '@/theme/tokens'
import { CART_CURRENCY } from './cart-messages'

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0)
}

function describeCoverage(cart: Cart): string {
  const sellers = cart.groups.filter((group) =>
    group.items.some((item) => item.purchasable),
  ).length
  const items =
    cart.purchasableCount === 1 ? '1 item' : `${cart.purchasableCount} items`
  const from = sellers === 1 ? '1 seller' : `${sellers} sellers`
  return `One payment for ${items} from ${from}. You pay on a secure Stripe page, then come straight back here.`
}

function describeUnavailable(count: number): string {
  return count === 1
    ? '1 item cannot be bought right now and is not in this total.'
    : `${count} items cannot be bought right now and are not in this total.`
}

export function CartSummary({ cart }: { cart: Cart }) {
  const unavailableCount = cart.itemCount - cart.purchasableCount

  return (
    <Card tone={CARD_TONE.raised} style={{ gap: SPACE.lg }}>
      <View style={{ gap: SPACE.xs }}>
        <AppText variant="heading">Order summary</AppText>
        <AppText variant="small" tone="muted">
          {cart.purchasableCount === 0
            ? 'Nothing in your cart can be bought right now.'
            : describeCoverage(cart)}
        </AppText>
      </View>
      <AmountList
        currency={CART_CURRENCY}
        rows={[
          {
            label: 'Items',
            minorUnits: sum(cart.groups.map((group) => group.itemsMinorUnits)),
          },
          {
            label: 'Shipping',
            minorUnits: sum(cart.groups.map((group) => group.shippingMinorUnits)),
          },
          { label: 'Total', minorUnits: cart.totalMinorUnits, isTotal: true },
        ]}
      />
      {unavailableCount === 0 ? null : (
        <AppText variant="small" tone="muted">
          {describeUnavailable(unavailableCount)}
        </AppText>
      )}
      <Separator />
      <BuyerReassurance />
    </Card>
  )
}
