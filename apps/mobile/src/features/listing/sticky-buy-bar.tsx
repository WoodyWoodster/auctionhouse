import type { GradedListing } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { shippingLabel } from '@/components/marketplace/shipping'
import { AppText } from '@/components/ui/app-text'
import { Notice } from '@/components/ui/notice'
import { PriceText } from '@/components/ui/price-text'
import { StickyBar } from '@/components/ui/sticky-bar'
import { SPACE } from '@/theme/tokens'
import { AddToCartButton } from './add-to-cart-button'
import { hasShippingCost, totalLabel } from './listing-cost'
import type { CartAction } from './use-cart-action'

const PRICE_SHARE = 2
const ACTION_SHARE = 3

interface StickyBuyBarProps {
  listing: GradedListing
  cartAction: CartAction
}

export function StickyBuyBar({ listing, cartAction }: StickyBuyBarProps) {
  return (
    <View style={{ position: 'absolute', right: 0, bottom: 0, left: 0 }}>
      <StickyBar accessibilityLabel="Add this item to your cart">
        <Notice message={cartAction.error} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACE.lg }}>
          <View style={{ flex: PRICE_SHARE }}>
            <PriceText
              minorUnits={listing.priceMinorUnits}
              currency={listing.currency}
              size="medium"
            />
            <AppText variant="small" tone="muted" tabular numberOfLines={1}>
              {hasShippingCost(listing)
                ? totalLabel(listing)
                : shippingLabel(listing)}
            </AppText>
          </View>
          <View style={{ flex: ACTION_SHARE }}>
            <AddToCartButton cartAction={cartAction} />
          </View>
        </View>
      </StickyBar>
    </View>
  )
}
