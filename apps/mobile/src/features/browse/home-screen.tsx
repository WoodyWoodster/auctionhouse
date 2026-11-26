import {
  type Catalogue,
  gradeListings,
  NO_FILTERS,
} from '@auctionhouse/api-client'
import { Link } from 'expo-router'
import { useMemo } from 'react'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/ui/screen-state'
import { failureOf } from '@/lib/api/http'
import { ICON_SIZE, MIN_TOUCH_TARGET, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import type { BrowseScope } from './browse-query'
import { HomeHero } from './home-hero'
import { HowItWorks } from './how-it-works'
import { ListingList } from './listing-list'
import { useBrowse } from './queries'
import { VerticalTiles } from './vertical-tiles'

const EVERYTHING: BrowseScope = {}

function NewestHeading({ showsSeeAll }: { showsSeeAll: boolean }) {
  const theme = useTheme()
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        columnGap: SPACE.lg,
      }}
    >
      <AppText variant="title">Newest listings</AppText>
      {showsSeeAll ? (
        <Link href="/search" asChild>
          <Pressable
            accessibilityRole="link"
            style={{
              minHeight: MIN_TOUCH_TARGET,
              flexDirection: 'row',
              alignItems: 'center',
              gap: SPACE.xs,
            }}
          >
            <AppText variant="detail" tone="primary" weight="semibold">
              See all listings
            </AppText>
            <Icon name="arrow" color={theme.primary} size={ICON_SIZE.sm} />
          </Pressable>
        </Link>
      ) : null}
    </View>
  )
}

export function HomeScreen({ catalogue }: { catalogue: Catalogue }) {
  const newest = useBrowse(EVERYTHING, NO_FILTERS)
  const newestListings = newest.data?.pages[0]?.listings
  const listings = useMemo(
    () => gradeListings(catalogue, newestListings ?? []),
    [catalogue, newestListings],
  )

  function emptyState() {
    if (newest.isPending) {
      return <LoadingState label="Loading listings" />
    }
    return newest.isError ? (
      <ErrorState
        failure={failureOf(newest.error)}
        onRetry={() => void newest.refetch()}
      />
    ) : (
      <EmptyState
        icon="tag"
        title="Nothing is for sale yet."
        message="New listings appear here as soon as sellers publish them."
      />
    )
  }

  return (
    <ListingList
      listings={listings}
      isRefreshing={newest.isRefetching}
      onRefresh={() => void newest.refetch()}
      empty={emptyState()}
      header={
        <View style={{ gap: SPACE.xxl }}>
          <HomeHero />
          <VerticalTiles catalogue={catalogue} listings={listings} />
          <HowItWorks />
          <NewestHeading showsSeeAll={listings.length > 0} />
        </View>
      }
    />
  )
}
