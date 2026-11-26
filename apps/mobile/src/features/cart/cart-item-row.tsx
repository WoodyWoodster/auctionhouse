import { type CartItem, CONDITION_LABEL } from '@auctionhouse/api-client'
import { ListingStatus } from '@auctionhouse/domain'
import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { PriceText } from '@/components/ui/price-text'
import { STATUS_TONE, StatusBadge } from '@/components/ui/status-badge'
import { Thumbnail } from '@/components/ui/thumbnail'
import {
  DISABLED_OPACITY,
  LAYOUT,
  PRESSED_OPACITY,
  SPACE,
  THUMBNAIL_SIZE,
} from '@/theme/tokens'
import { unavailableLabel, unavailableNote } from './cart-messages'

const TITLE_LINES = 3

function ItemSummary({ item, dimmed }: { item: CartItem; dimmed: boolean }) {
  const { listing } = item
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.md }}>
      <View style={{ opacity: dimmed ? DISABLED_OPACITY : 1 }}>
        <Thumbnail
          path={item.imageUrl ?? undefined}
          size={THUMBNAIL_SIZE.md}
          radius="sm"
        />
      </View>
      <View style={{ flex: 1, gap: SPACE.xxs }}>
        <AppText variant="ui" weight="medium" numberOfLines={TITLE_LINES}>
          {listing.title}
        </AppText>
        <AppText variant="small" tone="muted">
          {CONDITION_LABEL[listing.condition]}
        </AppText>
      </View>
    </View>
  )
}

interface CartItemRowProps {
  item: CartItem
  isRemoving: boolean
  onRemove: (listingId: string) => void
}

export function CartItemRow({ item, isRemoving, onRemove }: CartItemRowProps) {
  const { listing } = item
  const unavailable = unavailableLabel(item)
  const isUnavailable = unavailable !== null

  return (
    <View
      style={{
        gap: SPACE.sm,
        paddingHorizontal: LAYOUT.panelPadding,
        paddingVertical: SPACE.md,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.md }}>
        {listing.status === ListingStatus.Active ? (
          <Link
            href={{ pathname: '/listing/[id]', params: { id: listing.id } }}
            asChild
          >
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`${listing.title}, ${CONDITION_LABEL[listing.condition]}`}
              style={{ flex: 1 }}
            >
              {({ pressed }) => (
                <View style={{ opacity: pressed ? PRESSED_OPACITY : 1 }}>
                  <ItemSummary item={item} dimmed={isUnavailable} />
                </View>
              )}
            </Pressable>
          </Link>
        ) : (
          <View style={{ flex: 1 }}>
            <ItemSummary item={item} dimmed={isUnavailable} />
          </View>
        )}
        <View style={{ alignItems: 'flex-end' }}>
          <PriceText
            minorUnits={listing.priceMinorUnits}
            currency={listing.currency}
            unavailable={isUnavailable}
          />
          <Button
            label="Remove"
            busyLabel="Removing"
            accessibilityLabel={`Remove ${listing.title} from your cart`}
            variant={BUTTON_VARIANT.quiet}
            busy={isRemoving}
            onPress={() => onRemove(listing.id)}
            style={{ marginRight: -SPACE.sm }}
          />
        </View>
      </View>
      {unavailable === null ? null : (
        <View style={{ gap: SPACE.xs }}>
          <StatusBadge
            label={unavailable}
            tone={item.reserved ? STATUS_TONE.warning : STATUS_TONE.neutral}
          />
          <AppText variant="small" tone="muted">
            {unavailableNote(item)}
          </AppText>
        </View>
      )}
    </View>
  )
}
