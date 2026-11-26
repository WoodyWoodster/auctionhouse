import type { GradedListing } from '@auctionhouse/api-client'
import { formatMoney } from '@auctionhouse/api-client'
import { Image } from 'expo-image'
import { Link } from 'expo-router'
import { memo } from 'react'
import { Pressable, View } from 'react-native'
import { shippingLabel, ShippingText } from '@/components/marketplace/shipping'
import { AppText } from '@/components/ui/app-text'
import { Chip } from '@/components/ui/chip'
import { Icon } from '@/components/ui/icon'
import { PriceText } from '@/components/ui/price-text'
import { absoluteUrl } from '@/lib/config'
import {
  HAIRLINE,
  ICON_SIZE,
  PHOTO_ASPECT_RATIO,
  RADIUS,
  SPACE,
} from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const TITLE_LINES = 2
const PHOTO_FADE_MS = 150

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
          style={{ gap: SPACE.sm + SPACE.xxs }}
        >
          <View
            style={{
              aspectRatio: PHOTO_ASPECT_RATIO,
              borderRadius: RADIUS.xl,
              borderCurve: 'continuous',
              borderWidth: HAIRLINE,
              borderColor: theme.border,
              overflow: 'hidden',
              backgroundColor: theme.muted,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {photo === undefined ? (
              <Icon
                name="photo"
                color={theme.mutedForeground}
                size={ICON_SIZE.xl}
              />
            ) : (
              <Image
                source={{ uri: absoluteUrl(photo.url) }}
                style={{ width: '100%', height: '100%' }}
                contentFit="cover"
                recyclingKey={listing.id}
                transition={PHOTO_FADE_MS}
              />
            )}
          </View>
          <View style={{ gap: SPACE.xs, paddingHorizontal: SPACE.xxs }}>
            <PriceText
              minorUnits={listing.priceMinorUnits}
              currency={listing.currency}
            />
            <AppText variant="detail" weight="medium" numberOfLines={TITLE_LINES}>
              {listing.title}
            </AppText>
            <ShippingText
              shippingMinorUnits={listing.shippingMinorUnits}
              currency={listing.currency}
            />
            <Chip label={listing.conditionLabel} />
          </View>
        </Pressable>
      </Link>
    </View>
  )
})
