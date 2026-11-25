import type { GradedListing } from '@auctionhouse/api-client'
import { formatMoney } from '@auctionhouse/api-client'
import { Image } from 'expo-image'
import { Link } from 'expo-router'
import { memo } from 'react'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { absoluteUrl } from '@/lib/config'
import { RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const PHOTO_ASPECT_RATIO = 1
const TITLE_LINES = 2

function shippingLabel(listing: GradedListing): string {
  return listing.shippingMinorUnits === 0
    ? 'Free shipping'
    : `+ ${formatMoney(listing.shippingMinorUnits, listing.currency)} shipping`
}

export const ListingCard = memo(function ListingCard({
  listing,
}: {
  listing: GradedListing
}) {
  const theme = useTheme()
  const price = formatMoney(listing.priceMinorUnits, listing.currency)
  const photo = listing.images[0]

  return (
    <View style={{ flex: 1 }}>
      <Link
        href={{ pathname: '/listing/[id]', params: { id: listing.id } }}
        asChild
      >
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`${listing.title}, ${price}, ${shippingLabel(listing)}, ${listing.conditionLabel}`}
          style={{ gap: SPACE.sm }}
        >
        <View
          style={{
            aspectRatio: PHOTO_ASPECT_RATIO,
            borderRadius: RADIUS.md,
            borderCurve: 'continuous',
            overflow: 'hidden',
            backgroundColor: theme.muted,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {photo === undefined ? (
            <Icon name="photo" color={theme.mutedForeground} size={32} />
          ) : (
            <Image
              source={{ uri: absoluteUrl(photo.url) }}
              style={{ width: '100%', height: '100%' }}
              contentFit="cover"
              recyclingKey={listing.id}
              transition={150}
            />
          )}
        </View>
        <View style={{ gap: 2 }}>
          <AppText numberOfLines={TITLE_LINES} style={{ fontWeight: '600' }}>
            {listing.title}
          </AppText>
          <AppText tabular style={{ fontWeight: '700' }}>
            {price}
          </AppText>
          <AppText variant="caption" tone="muted" tabular>
            {shippingLabel(listing)}
          </AppText>
          <AppText variant="caption" tone="muted">
            {listing.conditionLabel}
          </AppText>
        </View>
        </Pressable>
      </Link>
    </View>
  )
})
