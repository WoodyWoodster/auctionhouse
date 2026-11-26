import type { Cart } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_SIZE } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
import { PriceText } from '@/components/ui/price-text'
import { StickyBar } from '@/components/ui/sticky-bar'
import {
  startCartCheckout,
  useHostedCheckout,
} from '@/features/checkout/use-hosted-checkout'
import { SPACE } from '@/theme/tokens'
import { CART_CURRENCY, describeCartCheckoutFailure } from './cart-messages'

function itemCountLabel(count: number): string {
  return count === 1 ? 'Total for 1 item' : `Total for ${count} items`
}

export function StickyPayBar({ cart }: { cart: Cart }) {
  const checkout = useHostedCheckout({
    start: startCartCheckout,
    describeFailure: describeCartCheckoutFailure,
  })
  if (cart.purchasableCount === 0) {
    return null
  }

  return (
    <StickyBar accessibilityLabel="Pay for your cart">
      <Notice message={checkout.error} />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: SPACE.lg,
        }}
      >
        <View style={{ flexShrink: 1, gap: SPACE.xxs }}>
          <AppText variant="small" tone="muted" numberOfLines={1}>
            {itemCountLabel(cart.purchasableCount)}
          </AppText>
          <PriceText
            minorUnits={cart.totalMinorUnits}
            currency={CART_CURRENCY}
            size="medium"
          />
        </View>
        <Button
          label="Pay for everything"
          busyLabel="Opening payment"
          icon="lock"
          size={BUTTON_SIZE.lg}
          busy={checkout.isRunning}
          accessibilityHint="Opens a secure Stripe payment page"
          onPress={() => checkout.run()}
        />
      </View>
    </StickyBar>
  )
}
