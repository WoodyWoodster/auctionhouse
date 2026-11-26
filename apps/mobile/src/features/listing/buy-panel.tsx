import { formatMoney, type GradedListing } from '@auctionhouse/api-client'
import type { RefObject } from 'react'
import { View } from 'react-native'
import { BuyerReassurance } from '@/components/marketplace/buyer-reassurance'
import { shippingLabel } from '@/components/marketplace/shipping'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { Notice, NOTICE_KIND } from '@/components/ui/notice'
import { PriceText } from '@/components/ui/price-text'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { BuyActions } from './buy-actions'
import { hasShippingCost, totalLabel } from './listing-cost'
import type { CartAction } from './use-cart-action'
import type { ViewRef } from './use-on-screen'

const FACT_SEPARATOR = ' · '
const OWN_LISTING_TITLE = 'This is your listing'
const OWN_LISTING_NOTE = 'You cannot buy your own item or add it to your cart.'
const NOT_FOR_SALE_NOTE = 'This item is not for sale right now.'
const SECURE_CHECKOUT = 'Safe, encrypted checkout'

interface BuyPanelProps {
  listing: GradedListing
  conditionDescription: string | null
  isOwnListing: boolean
  isForSale: boolean
  cartAction: CartAction
  addToCartRef: RefObject<ViewRef | null>
  onAddToCartLayout: () => void
}

function Condition({
  label,
  description,
}: {
  label: string
  description: string | null
}) {
  return (
    <AppText
      variant="ui"
      tone="muted"
      accessibilityLabel={`Condition: ${label}${description === null ? '' : `. ${description}`}`}
    >
      <AppText variant="ui" weight="medium">
        {label}
      </AppText>
      {description === null ? null : `${FACT_SEPARATOR}${description}`}
    </AppText>
  )
}

function Cost({ listing }: { listing: GradedListing }) {
  const price = formatMoney(listing.priceMinorUnits, listing.currency)
  const shipping = shippingLabel(listing)
  const total = hasShippingCost(listing) ? totalLabel(listing) : null
  return (
    <View
      accessible
      accessibilityLabel={[`Price ${price}`, shipping, total]
        .filter((part) => part !== null)
        .join(', ')}
      style={{ gap: SPACE.xs }}
    >
      <PriceText
        minorUnits={listing.priceMinorUnits}
        currency={listing.currency}
        size="large"
      />
      <AppText variant="ui" tone="muted" tabular>
        {shipping}
        {total === null ? null : (
          <>
            {FACT_SEPARATOR}
            <AppText variant="ui" weight="medium" tabular>
              {total}
            </AppText>
          </>
        )}
      </AppText>
    </View>
  )
}

function SecureCheckout() {
  const theme = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.sm }}>
      <View style={{ paddingTop: SPACE.xxs }}>
        <Icon name="lock" color={theme.mutedForeground} />
      </View>
      <AppText variant="ui" tone="muted" style={{ flex: 1 }}>
        {SECURE_CHECKOUT}
      </AppText>
    </View>
  )
}

export function BuyPanel({
  listing,
  conditionDescription,
  isOwnListing,
  isForSale,
  cartAction,
  addToCartRef,
  onAddToCartLayout,
}: BuyPanelProps) {
  return (
    <View style={{ gap: SPACE.lg }}>
      <View style={{ gap: SPACE.sm }}>
        <AppText variant="titleLg" selectable>
          {listing.title}
        </AppText>
        <Condition
          label={listing.conditionLabel}
          description={conditionDescription}
        />
      </View>
      <Cost listing={listing} />
      {isOwnListing ? (
        <Notice
          kind={NOTICE_KIND.status}
          title={OWN_LISTING_TITLE}
          message={OWN_LISTING_NOTE}
        />
      ) : isForSale ? (
        <BuyActions
          listingId={listing.id}
          cartAction={cartAction}
          primaryRef={addToCartRef}
          onPrimaryLayout={onAddToCartLayout}
        />
      ) : (
        <Notice kind={NOTICE_KIND.status} message={NOT_FOR_SALE_NOTE} />
      )}
      <View style={{ gap: SPACE.sm }}>
        <BuyerReassurance />
        <SecureCheckout />
      </View>
    </View>
  )
}
