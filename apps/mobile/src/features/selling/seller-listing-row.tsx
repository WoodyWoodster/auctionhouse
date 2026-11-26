import {
  formatMoney,
  type GradedSellerListing,
  LISTING_STATUS_LABEL,
} from '@auctionhouse/api-client'
import { ListingStatus } from '@auctionhouse/domain'
import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'
import { shippingLabel } from '@/components/marketplace/shipping'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { Notice, NOTICE_KIND } from '@/components/ui/notice'
import { PriceText } from '@/components/ui/price-text'
import {
  STATUS_TONE,
  StatusBadge,
  type StatusTone,
} from '@/components/ui/status-badge'
import { Thumbnail } from '@/components/ui/thumbnail'
import { APP_NAME } from '@/lib/brand'
import { LAYOUT, SPACE, THUMBNAIL_SIZE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const TITLE_LINES = 2
const DRAFT_NOTE = 'Not on sale yet. Finish and publish this draft on the website.'
const NO_REMOVAL_REASON = `${APP_NAME} staff removed this listing. No reason was recorded.`

const TONE_BY_STATUS: Record<ListingStatus, StatusTone> = {
  [ListingStatus.Draft]: STATUS_TONE.warning,
  [ListingStatus.Active]: STATUS_TONE.success,
  [ListingStatus.Sold]: STATUS_TONE.solid,
  [ListingStatus.Removed]: STATUS_TONE.danger,
  [ListingStatus.Suspended]: STATUS_TONE.danger,
}

function inStock(quantity: number): string {
  return `${quantity} in stock`
}

interface SummaryProps {
  listing: GradedSellerListing
  pressed: boolean
}

function ListingSummary({ listing, pressed }: SummaryProps) {
  const theme = useTheme()
  const isActive = listing.status === ListingStatus.Active
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: SPACE.md,
        paddingHorizontal: LAYOUT.gutter,
        paddingVertical: SPACE.md,
        backgroundColor: pressed ? theme.surface : theme.background,
      }}
    >
      <Thumbnail
        path={listing.images[0]?.url}
        size={THUMBNAIL_SIZE.md}
        radius="sm"
        recyclingKey={listing.id}
      />
      <View style={{ flex: 1, gap: SPACE.xs }}>
        <AppText variant="ui" weight="medium" numberOfLines={TITLE_LINES}>
          {listing.title}
        </AppText>
        <AppText variant="small" tone="muted" tabular numberOfLines={1}>
          {listing.conditionLabel} · {shippingLabel(listing)}
        </AppText>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            columnGap: SPACE.md,
            rowGap: SPACE.xs,
          }}
        >
          <View
            style={{ flexDirection: 'row', alignItems: 'baseline', gap: SPACE.sm }}
          >
            <PriceText
              minorUnits={listing.priceMinorUnits}
              currency={listing.currency}
            />
            <AppText variant="small" tone="muted" tabular>
              {inStock(listing.quantity)}
            </AppText>
          </View>
          <StatusBadge
            label={LISTING_STATUS_LABEL[listing.status]}
            tone={TONE_BY_STATUS[listing.status]}
          />
        </View>
        {listing.status === ListingStatus.Draft ? (
          <AppText variant="small" tone="muted">
            {DRAFT_NOTE}
          </AppText>
        ) : null}
      </View>
      {isActive ? <Icon name="chevron" color={theme.subtle} /> : null}
    </View>
  )
}

export function SellerListingRow({ listing }: { listing: GradedSellerListing }) {
  if (listing.status === ListingStatus.Active) {
    return (
      <Link href={{ pathname: '/listing/[id]', params: { id: listing.id } }} asChild>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`${listing.title}, ${formatMoney(listing.priceMinorUnits, listing.currency)}, ${LISTING_STATUS_LABEL[listing.status]}, ${inStock(listing.quantity)}`}
          accessibilityHint="Opens the listing as buyers see it"
        >
          {({ pressed }) => <ListingSummary listing={listing} pressed={pressed} />}
        </Pressable>
      </Link>
    )
  }
  return (
    <View>
      <ListingSummary listing={listing} pressed={false} />
      {listing.status === ListingStatus.Removed ? (
        <View style={{ paddingHorizontal: LAYOUT.gutter, paddingBottom: SPACE.md }}>
          <Notice
            kind={NOTICE_KIND.warning}
            title={`Removed by ${APP_NAME}`}
            message={listing.removalReason ?? NO_REMOVAL_REASON}
          />
        </View>
      ) : null}
    </View>
  )
}
