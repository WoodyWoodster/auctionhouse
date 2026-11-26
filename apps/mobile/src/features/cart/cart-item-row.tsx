import type { CartItem } from '@auctionhouse/api-client'
import { Image } from 'expo-image'
import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { PriceText } from '@/components/ui/price-text'
import { StatusBadge } from '@/components/ui/status-badge'
import { absoluteUrl } from '@/lib/config'
import {
  DISABLED_OPACITY,
  HAIRLINE,
  MIN_TOUCH_TARGET,
  RADIUS,
  SPACE,
} from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { unavailableLabel, unavailableNote } from './cart-messages'

const PHOTO_SIZE = 80
const TITLE_LINES = 2

interface CartItemRowProps {
  item: CartItem
  isRemoving: boolean
  onRemove: (listingId: string) => void
}

export function CartItemRow({ item, isRemoving, onRemove }: CartItemRowProps) {
  const theme = useTheme()
  const { listing } = item
  const unavailable = unavailableLabel(item)

  return (
    <View style={{ gap: SPACE.sm, paddingVertical: SPACE.md }}>
      <View style={{ flexDirection: 'row', gap: SPACE.md }}>
        <View
          style={{
            width: PHOTO_SIZE,
            height: PHOTO_SIZE,
            borderRadius: RADIUS.lg,
            borderCurve: 'continuous',
            borderWidth: HAIRLINE,
            borderColor: theme.border,
            overflow: 'hidden',
            backgroundColor: theme.muted,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: unavailable === null ? 1 : DISABLED_OPACITY,
          }}
        >
          {item.imageUrl === null ? (
            <Icon name="photo" color={theme.mutedForeground} />
          ) : (
            <Image
              source={{ uri: absoluteUrl(item.imageUrl) }}
              style={{ width: PHOTO_SIZE, height: PHOTO_SIZE }}
              contentFit="cover"
            />
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Link
            href={{ pathname: '/listing/[id]', params: { id: listing.id } }}
            asChild
          >
            <Pressable
              accessibilityRole="link"
              style={{ minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' }}
            >
              <AppText variant="detail" weight="semibold" numberOfLines={TITLE_LINES}>
                {listing.title}
              </AppText>
            </Pressable>
          </Link>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: SPACE.sm,
            }}
          >
            <PriceText
              minorUnits={listing.priceMinorUnits}
              currency={listing.currency}
              unavailable={unavailable !== null}
            />
            <Button
              label="Remove"
              busyLabel="Removing"
              accessibilityLabel={`Remove ${listing.title} from your cart`}
              variant={BUTTON_VARIANT.plain}
              busy={isRemoving}
              onPress={() => onRemove(listing.id)}
            />
          </View>
        </View>
      </View>
      {unavailable === null ? null : (
        <View style={{ gap: SPACE.xs }}>
          <StatusBadge label={unavailable} />
          <AppText variant="small" tone="muted">
            {unavailableNote(item)}
          </AppText>
        </View>
      )}
    </View>
  )
}
