import type { GradedListing } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { ShippingText } from '@/components/marketplace/shipping'
import { Notice } from '@/components/ui/notice'
import { PriceText } from '@/components/ui/price-text'
import { StickyBar } from '@/components/ui/sticky-bar'
import { SPACE } from '@/theme/tokens'
import { AddToCartButton } from './add-to-cart-button'
import type { CartAction } from './use-cart-action'

interface StickyBuyBarProps {
  listing: GradedListing
  cartAction: CartAction
}

export function StickyBuyBar({ listing, cartAction }: StickyBuyBarProps) {
  return (
    <StickyBar accessibilityLabel="Add this item to your cart">
      <Notice message={cartAction.error} />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: SPACE.lg,
        }}
      >
        <View style={{ flexShrink: 1, gap: SPACE.xxs }}>
          <PriceText
            minorUnits={listing.priceMinorUnits}
            currency={listing.currency}
            size="medium"
          />
          <ShippingText
            shippingMinorUnits={listing.shippingMinorUnits}
            currency={listing.currency}
          />
        </View>
        <AddToCartButton cartAction={cartAction} inCartLabel="View cart" />
      </View>
    </StickyBar>
  )
}
