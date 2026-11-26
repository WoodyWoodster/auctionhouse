import type { RefObject } from 'react'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_SIZE, BUTTON_VARIANT } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Notice } from '@/components/ui/notice'
import { useRequireSignIn } from '@/features/auth/use-require-sign-in'
import { describeBuyNowFailure } from '@/features/cart/cart-messages'
import {
  startBuyNow,
  useHostedCheckout,
} from '@/features/checkout/use-hosted-checkout'
import { ICON_SIZE, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AddToCartButton } from './add-to-cart-button'
import type { CartAction } from './use-cart-action'
import type { ViewRef } from './use-on-screen'

interface BuyActionsProps {
  listingId: string
  cartAction: CartAction
  primaryRef: RefObject<ViewRef | null>
  onPrimaryLayout: () => void
}

function InCartNote() {
  const theme = useTheme()
  return (
    <View
      accessible
      accessibilityLiveRegion="polite"
      style={{ flexDirection: 'row', alignItems: 'center', gap: SPACE.sm }}
    >
      <Icon name="check" size={ICON_SIZE.sm} color={theme.success} />
      <AppText variant="ui" weight="medium">
        In your cart
      </AppText>
    </View>
  )
}

export function BuyActions({
  listingId,
  cartAction,
  primaryRef,
  onPrimaryLayout,
}: BuyActionsProps) {
  const requireSignIn = useRequireSignIn()
  const buyNow = useHostedCheckout({
    start: () => startBuyNow(listingId),
    describeFailure: describeBuyNowFailure,
  })

  return (
    <View style={{ gap: SPACE.md }}>
      {cartAction.isInCart ? <InCartNote /> : null}
      <View ref={primaryRef} onLayout={onPrimaryLayout} collapsable={false}>
        <AddToCartButton cartAction={cartAction} />
      </View>
      <Notice message={cartAction.error} />
      <Button
        label="Buy now"
        busyLabel="Opening secure checkout"
        size={BUTTON_SIZE.lg}
        variant={BUTTON_VARIANT.outline}
        busy={buyNow.isRunning}
        accessibilityHint="Opens a secure payment page"
        onPress={() => requireSignIn(() => buyNow.run())}
      />
      <Notice message={buyNow.error} />
    </View>
  )
}
