import type { Cart } from '@auctionhouse/api-client'
import { formatMoney } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Notice } from '@/components/ui/notice'
import {
  startCartCheckout,
  useHostedCheckout,
} from '@/features/checkout/use-hosted-checkout'
import { SPACE } from '@/theme/tokens'
import { CART_CURRENCY, describeCartCheckoutFailure } from './cart-messages'

function describeCoverage(cart: Cart): string {
  const sellers = cart.groups.filter((group) =>
    group.items.some((item) => item.purchasable),
  ).length
  const items =
    cart.purchasableCount === 1 ? '1 item' : `${cart.purchasableCount} items`
  const from = sellers === 1 ? '1 seller' : `${sellers} sellers`
  return `One payment for ${items} from ${from}. You pay on a secure Stripe page, then come straight back here.`
}

export function CartSummary({ cart }: { cart: Cart }) {
  const checkout = useHostedCheckout({
    start: startCartCheckout,
    describeFailure: describeCartCheckoutFailure,
  })
  const total = formatMoney(cart.totalMinorUnits, CART_CURRENCY)
  const unavailableCount = cart.itemCount - cart.purchasableCount

  return (
    <Card>
      <View
        accessible
        accessibilityLabel={`Total ${total}`}
        style={{ flexDirection: 'row', justifyContent: 'space-between', gap: SPACE.md }}
      >
        <AppText variant="title">Total</AppText>
        <AppText variant="title" tabular selectable>
          {total}
        </AppText>
      </View>
      {unavailableCount === 0 ? null : (
        <AppText tone="muted">
          {unavailableCount === 1
            ? '1 item cannot be bought right now and is not in this total.'
            : `${unavailableCount} items cannot be bought right now and are not in this total.`}
        </AppText>
      )}
      <Notice message={checkout.error} />
      {cart.purchasableCount === 0 ? (
        <AppText>Nothing in your cart can be bought right now.</AppText>
      ) : (
        <>
          <Button
            label="Pay for everything"
            busyLabel="Opening payment"
            busy={checkout.isRunning}
            onPress={() => checkout.run()}
          />
          <AppText variant="caption" tone="muted">
            {describeCoverage(cart)}
          </AppText>
        </>
      )}
    </Card>
  )
}
