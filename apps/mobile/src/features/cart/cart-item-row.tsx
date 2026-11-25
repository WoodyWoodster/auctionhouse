import type { CartItem } from '@auctionhouse/api-client'
import { formatMoney } from '@auctionhouse/api-client'
import { Image } from 'expo-image'
import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { StatusBadge } from '@/components/ui/status-badge'
import { absoluteUrl } from '@/lib/config'
import { MIN_TOUCH_TARGET, RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { unavailableLabel, unavailableNote } from './cart-messages'

const PHOTO_SIZE = 72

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
    <View style={{ gap: SPACE.sm }}>
      <View style={{ flexDirection: 'row', gap: SPACE.md }}>
        <View
          style={{
            width: PHOTO_SIZE,
            height: PHOTO_SIZE,
            borderRadius: RADIUS.sm,
            borderCurve: 'continuous',
            overflow: 'hidden',
            backgroundColor: theme.muted,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: unavailable === null ? 1 : 0.6,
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
        <View style={{ flex: 1, gap: 2 }}>
          <Link
            href={{ pathname: '/listing/[id]', params: { id: listing.id } }}
            asChild
          >
            <Pressable
              accessibilityRole="link"
              style={{ minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' }}
            >
              <AppText
                variant="label"
                style={{ textDecorationLine: 'underline' }}
              >
                {listing.title}
              </AppText>
            </Pressable>
          </Link>
          <AppText
            tabular
            style={
              unavailable === null
                ? { fontWeight: '700' }
                : { textDecorationLine: 'line-through' }
            }
          >
            {formatMoney(listing.priceMinorUnits, listing.currency)}
          </AppText>
        </View>
      </View>
      {unavailable === null ? null : (
        <View style={{ gap: SPACE.xs }}>
          <StatusBadge label={unavailable} />
          <AppText variant="caption" tone="muted">
            {unavailableNote(item)}
          </AppText>
        </View>
      )}
      <Button
        label="Remove"
        busyLabel="Removing"
        accessibilityLabel={`Remove ${listing.title} from your cart`}
        variant={BUTTON_VARIANT.outline}
        busy={isRemoving}
        onPress={() => onRemove(listing.id)}
        style={{ alignSelf: 'flex-start' }}
      />
    </View>
  )
}
