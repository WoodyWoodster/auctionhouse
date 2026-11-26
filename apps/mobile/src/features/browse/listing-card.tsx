import type { GradedListing } from '@auctionhouse/api-client'
import { formatMoney } from '@auctionhouse/api-client'
import { Link } from 'expo-router'
import { memo } from 'react'
import { Pressable, View } from 'react-native'
import { shippingLabel } from '@/components/marketplace/shipping'
import { AppText } from '@/components/ui/app-text'
import { PriceText } from '@/components/ui/price-text'
import { Thumbnail } from '@/components/ui/thumbnail'
import { PRESSED_OPACITY, SPACE } from '@/theme/tokens'

const TITLE_LINES = 2
const PHOTO_GAP = SPACE.sm + SPACE.xxs

export const ListingCard = memo(function ListingCard({
  listing,
}: {
  listing: GradedListing
}) {
  const price = formatMoney(listing.priceMinorUnits, listing.currency)
  const shipping = shippingLabel(listing)

  return (
    <View style={{ flex: 1 }}>
      <Link
        href={{ pathname: '/listing/[id]', params: { id: listing.id } }}
        asChild
      >
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`${listing.title}, ${price}, ${shipping}, ${listing.conditionLabel}`}
        >
          {({ pressed }) => (
            <View style={{ gap: PHOTO_GAP, opacity: pressed ? PRESSED_OPACITY : 1 }}>
              <Thumbnail path={listing.images[0]?.url} recyclingKey={listing.id} />
              <View style={{ gap: SPACE.xs }}>
                <PriceText
                  minorUnits={listing.priceMinorUnits}
                  currency={listing.currency}
                />
                <AppText variant="ui" numberOfLines={TITLE_LINES}>
                  {listing.title}
                </AppText>
                <View>
                  <AppText variant="small" tone="muted" numberOfLines={1}>
                    {listing.conditionLabel}
                  </AppText>
                  <AppText variant="small" tone="muted" tabular numberOfLines={1}>
                    {shipping}
                  </AppText>
                </View>
              </View>
            </View>
          )}
        </Pressable>
      </Link>
    </View>
  )
})
