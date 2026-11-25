import {
  type Catalogue,
  formatMoney,
  type GradedSellerListing,
  gradeListings,
  LISTING_STATUS_LABEL,
} from '@auctionhouse/api-client'
import { ListingStatus } from '@auctionhouse/domain'
import { Link } from 'expo-router'
import { FlatList, Pressable, RefreshControl, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Card } from '@/components/ui/card'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/ui/screen-state'
import { StatusBadge } from '@/components/ui/status-badge'
import { SignInPrompt } from '@/features/auth/sign-in-prompt'
import { AUTH_STATUS, useAuth } from '@/features/auth/use-auth'
import { failureOf } from '@/lib/api/http'
import { MIN_TOUCH_TARGET, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { useSellerListings } from './selling'
import { APP_NAME } from '@/lib/brand'

const STATUS_NOTE: Partial<Record<ListingStatus, string>> = {
  [ListingStatus.Draft]:
    'Not on sale yet. Finish and publish this draft on the website.',
}

function SellerListingRow({ listing }: { listing: GradedSellerListing }) {
  const note = STATUS_NOTE[listing.status]
  return (
    <Card>
      <AppText variant="label">{listing.title}</AppText>
      <StatusBadge
        label={LISTING_STATUS_LABEL[listing.status]}
        needsAction={
          listing.status === ListingStatus.Draft ||
          listing.status === ListingStatus.Removed
        }
      />
      <AppText tone="muted" tabular>
        {formatMoney(listing.priceMinorUnits, listing.currency)} plus{' '}
        {formatMoney(listing.shippingMinorUnits, listing.currency)} shipping.{' '}
        {listing.conditionLabel}. Quantity {listing.quantity}.
      </AppText>
      {note === undefined ? null : <AppText>{note}</AppText>}
      {listing.status === ListingStatus.Removed ? (
        <View style={{ gap: SPACE.xs }}>
          <AppText variant="label">Removed by {APP_NAME}</AppText>
          <AppText selectable>
            {listing.removalReason ??
              `${APP_NAME} staff removed this listing. No reason was recorded.`}
          </AppText>
        </View>
      ) : null}
      {listing.status === ListingStatus.Active ? (
        <Link
          href={{ pathname: '/listing/[id]', params: { id: listing.id } }}
          asChild
        >
          <Pressable
            accessibilityRole="link"
            style={{ minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' }}
          >
            <AppText tone="primary" style={{ textDecorationLine: 'underline' }}>
              View as buyers see it
            </AppText>
          </Pressable>
        </Link>
      ) : null}
    </Card>
  )
}

export function SellerListingsScreen({ catalogue }: { catalogue: Catalogue }) {
  const theme = useTheme()
  const auth = useAuth()
  const listings = useSellerListings(auth.isSignedIn)

  if (auth.status === AUTH_STATUS.signedOut) {
    return (
      <SignInPrompt
        title="Sign in to see your listings"
        message="Your listings and their status appear here."
      />
    )
  }
  if (auth.status === AUTH_STATUS.loading || listings.isPending) {
    return <LoadingState label="Loading your listings" />
  }
  if (listings.isError) {
    return (
      <ErrorState
        failure={failureOf(listings.error)}
        onRetry={() => void listings.refetch()}
      />
    )
  }
  return (
    <FlatList
      data={gradeListings(catalogue, listings.data)}
      keyExtractor={(listing) => listing.id}
      renderItem={({ item }) => <SellerListingRow listing={item} />}
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{ padding: SPACE.lg, gap: SPACE.md, flexGrow: 1 }}
      refreshControl={
        <RefreshControl
          refreshing={listings.isRefetching}
          onRefresh={() => void listings.refetch()}
          tintColor={theme.primary}
        />
      }
      ListEmptyComponent={
        <EmptyState
          title="You have no listings yet."
          message={`Create your first listing on the ${APP_NAME} website.`}
        />
      }
    />
  )
}
