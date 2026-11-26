import { type Cart, formatMoney } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_SIZE, BUTTON_VARIANT } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
import { PriceText } from '@/components/ui/price-text'
import { StickyBar } from '@/components/ui/sticky-bar'
import {
  startCartCheckout,
  useHostedCheckout,
} from '@/features/checkout/use-hosted-checkout'
import { SPACE } from '@/theme/tokens'
import { CART_CURRENCY, describeCartCheckoutFailure } from './cart-messages'
import { itemCountLabel } from './count-label'

const CHECK_OUT = 'Check out'
const BAR_SHARE = { total: 2, action: 3 } as const

export function StickyCheckoutBar({ cart }: { cart: Cart }) {
  const checkout = useHostedCheckout({
    start: startCartCheckout,
    describeFailure: describeCartCheckoutFailure,
  })
  if (cart.purchasableCount === 0) {
    return null
  }

  return (
    <StickyBar accessibilityLabel={CHECK_OUT}>
      <Notice message={checkout.error} />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: SPACE.lg,
        }}
      >
        <View style={{ flex: BAR_SHARE.total, gap: SPACE.xxs }}>
          <PriceText
            minorUnits={cart.totalMinorUnits}
            currency={CART_CURRENCY}
            size="medium"
          />
          <AppText variant="small" tone="muted" tabular numberOfLines={1}>
            Total for {itemCountLabel(cart.purchasableCount)}
          </AppText>
        </View>
        <Button
          label={CHECK_OUT}
          busyLabel="Opening checkout"
          accessibilityLabel={`${CHECK_OUT}, ${formatMoney(cart.totalMinorUnits, CART_CURRENCY)}`}
          accessibilityHint="Opens secure checkout"
          size={BUTTON_SIZE.lg}
          variant={BUTTON_VARIANT.brand}
          busy={checkout.isRunning}
          onPress={() => checkout.run()}
          style={{ flex: BAR_SHARE.action }}
        />
      </View>
    </StickyBar>
  )
}
