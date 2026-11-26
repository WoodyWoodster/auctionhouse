import type { GradedListing } from '@auctionhouse/api-client'
import { AmountList } from '@/components/marketplace/amount-list'
import { BuyerReassurance } from '@/components/marketplace/buyer-reassurance'
import { Button, BUTTON_SIZE, BUTTON_VARIANT } from '@/components/ui/button'
import { Card, CARD_TONE } from '@/components/ui/card'
import { Notice, NOTICE_KIND } from '@/components/ui/notice'
import { Separator } from '@/components/ui/separator'
import { useRequireSignIn } from '@/features/auth/use-require-sign-in'
import { describeBuyNowFailure } from '@/features/cart/cart-messages'
import {
  startBuyNow,
  useHostedCheckout,
} from '@/features/checkout/use-hosted-checkout'
import { SPACE } from '@/theme/tokens'
import { AddToCartButton } from './add-to-cart-button'
import type { CartAction } from './use-cart-action'

const OWN_LISTING_NOTE =
  'This is your own listing, so you cannot buy it or add it to your cart.'

interface BuyPanelProps {
  listing: GradedListing
  isOwnListing: boolean
  cartAction: CartAction
}

export function BuyPanel({ listing, isOwnListing, cartAction }: BuyPanelProps) {
  const requireSignIn = useRequireSignIn()
  const buyNow = useHostedCheckout({
    start: () => startBuyNow(listing.id),
    describeFailure: describeBuyNowFailure,
  })

  return (
    <Card
      tone={CARD_TONE.raised}
      accessibilityLabel="Price and purchase"
      style={{ gap: SPACE.lg }}
    >
      <AmountList
        currency={listing.currency}
        rows={[
          { label: 'Item', minorUnits: listing.priceMinorUnits },
          { label: 'Shipping', minorUnits: listing.shippingMinorUnits },
          {
            label: 'Total',
            minorUnits: listing.priceMinorUnits + listing.shippingMinorUnits,
            isTotal: true,
          },
        ]}
      />
      {isOwnListing ? (
        <Notice kind={NOTICE_KIND.status} message={OWN_LISTING_NOTE} />
      ) : (
        <>
          <AddToCartButton
            cartAction={cartAction}
            inCartLabel="In your cart. View cart"
          />
          <Button
            label="Buy now"
            busyLabel="Opening payment"
            size={BUTTON_SIZE.lg}
            variant={BUTTON_VARIANT.outline}
            busy={buyNow.isRunning}
            accessibilityHint="Opens a secure Stripe payment page"
            onPress={() => requireSignIn(() => buyNow.run())}
          />
          <Notice message={buyNow.error} />
        </>
      )}
      <Separator />
      <BuyerReassurance />
    </Card>
  )
}
