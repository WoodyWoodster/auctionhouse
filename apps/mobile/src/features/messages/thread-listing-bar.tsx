import {
  formatMoney,
  LISTING_STATUS_LABEL,
  type Listing,
} from '@auctionhouse/api-client'
import { ListingStatus } from '@auctionhouse/domain'
import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { StatusBadge } from '@/components/ui/status-badge'
import { Thumbnail } from '@/components/ui/thumbnail'
import { HAIRLINE, LAYOUT, SPACE, THUMBNAIL_SIZE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const UNKNOWN_TITLE = 'View the listing'

interface ThreadListingBarProps {
  listingId: string
  title: string | undefined
  listing: Listing | undefined
}

export function ThreadListingBar({ listingId, title, listing }: ThreadListingBarProps) {
  const theme = useTheme()
  const shownTitle = title ?? listing?.title ?? UNKNOWN_TITLE
  const price =
    listing === undefined
      ? null
      : formatMoney(listing.priceMinorUnits, listing.currency)
  const status =
    listing === undefined || listing.status === ListingStatus.Active
      ? null
      : LISTING_STATUS_LABEL[listing.status]
  const spoken = [shownTitle, price, status]
    .filter((part) => part !== null)
    .join(', ')

  return (
    <Link href={{ pathname: '/listing/[id]', params: { id: listingId } }} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={spoken}
        accessibilityHint="Opens the listing"
      >
        {({ pressed }) => (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: SPACE.md,
              paddingHorizontal: LAYOUT.gutter,
              paddingVertical: SPACE.sm,
              borderBottomWidth: HAIRLINE,
              borderBottomColor: theme.border,
              backgroundColor: pressed ? theme.surface : theme.background,
            }}
          >
            <Thumbnail
              path={listing?.images[0]?.url}
              size={THUMBNAIL_SIZE.sm}
              radius="sm"
              recyclingKey={listingId}
            />
            <View style={{ flex: 1, gap: SPACE.xxs }}>
              <AppText variant="ui" weight="medium" numberOfLines={1}>
                {shownTitle}
              </AppText>
              {price === null ? null : (
                <View
                  style={{ flexDirection: 'row', alignItems: 'center', gap: SPACE.sm }}
                >
                  <AppText variant="small" tone="muted" tabular>
                    {price}
                  </AppText>
                  {status === null ? null : <StatusBadge label={status} />}
                </View>
              )}
            </View>
            <Icon name="chevron" color={theme.subtle} />
          </View>
        )}
      </Pressable>
    </Link>
  )
}
