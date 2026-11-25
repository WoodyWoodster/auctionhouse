import type { GradedListing } from '@auctionhouse/api-client'
import { useRouter } from 'expo-router'
import { AmountList } from '@/components/marketplace/amount-list'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Notice, NOTICE_KIND } from '@/components/ui/notice'
import { useRequireSignIn } from '@/features/auth/use-require-sign-in'
import { describeBuyNowFailure } from '@/features/cart/cart-messages'
import { isInCart, useAddToCart, useCart } from '@/features/cart/queries'
import {
  startBuyNow,
  useHostedCheckout,
} from '@/features/checkout/use-hosted-checkout'

const OWN_LISTING_NOTE =
  'This is your own listing, so you cannot buy it or add it to your cart.'

interface BuyPanelProps {
  listing: GradedListing
  isOwnListing: boolean
}

export function BuyPanel({ listing, isOwnListing }: BuyPanelProps) {
  const router = useRouter()
  const requireSignIn = useRequireSignIn()
  const cart = useCart()
  const add = useAddToCart()
  const buyNow = useHostedCheckout({
    start: () => startBuyNow(listing.id),
    describeFailure: describeBuyNowFailure,
  })
  const inCart = isInCart(cart.data, listing.id)

  return (
    <Card accessibilityLabel="Price and purchase">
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
          <Notice message={buyNow.error} />
          <Button
            label="Buy now"
            busyLabel="Opening payment"
            busy={buyNow.isRunning}
            accessibilityHint="Opens a secure Stripe payment page"
            onPress={() => requireSignIn(() => buyNow.run())}
          />
          <Notice message={add.error} />
          {inCart ? (
            <Button
              label="In your cart. View cart"
              variant={BUTTON_VARIANT.outline}
              onPress={() => router.navigate('/cart')}
            />
          ) : (
            <Button
              label="Add to cart"
              busyLabel="Adding"
              variant={BUTTON_VARIANT.outline}
              busy={add.isRunning}
              onPress={() => requireSignIn(() => add.run(listing.id))}
            />
          )}
        </>
      )}
    </Card>
  )
}
