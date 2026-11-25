import {
  type Catalogue,
  gradeListings,
  NO_FILTERS,
} from '@auctionhouse/api-client'
import { Link } from 'expo-router'
import { useMemo } from 'react'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Card } from '@/components/ui/card'
import { Icon } from '@/components/ui/icon'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/ui/screen-state'
import { failureOf } from '@/lib/api/http'
import { TAGLINE } from '@/lib/brand'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import type { BrowseScope } from './browse-query'
import { ListingList } from './listing-list'
import { useBrowse } from './queries'

const EVERYTHING: BrowseScope = {}

function VerticalTiles({ catalogue }: { catalogue: Catalogue }) {
  const theme = useTheme()
  if (catalogue.verticals.length === 0) {
    return null
  }
  return (
    <View style={{ gap: SPACE.md }}>
      <AppText variant="title">Where to start</AppText>
      {catalogue.verticals.map((vertical) => (
        <Link
          key={vertical.id}
          href={{
            pathname: '/browse/[verticalId]',
            params: { verticalId: vertical.id },
          }}
          asChild
        >
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`${vertical.name}. ${vertical.description}`}
          >
            <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="lead" style={{ fontWeight: '700' }}>
                  {vertical.name}
                </AppText>
                <AppText tone="muted">{vertical.description}</AppText>
              </View>
              <Icon name="chevron" color={theme.mutedForeground} />
            </Card>
          </Pressable>
        </Link>
      ))}
    </View>
  )
}

export function HomeScreen({ catalogue }: { catalogue: Catalogue }) {
  const newest = useBrowse(EVERYTHING, NO_FILTERS)
  const listings = useMemo(
    () => gradeListings(catalogue, newest.data?.pages[0]?.listings ?? []),
    [catalogue, newest.data],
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
        <View style={{ gap: SPACE.xl }}>
          <AppText variant="display">{TAGLINE}</AppText>
          <VerticalTiles catalogue={catalogue} />
          <AppText variant="title">Newest listings</AppText>
        </View>
      }
    />
  )
}
