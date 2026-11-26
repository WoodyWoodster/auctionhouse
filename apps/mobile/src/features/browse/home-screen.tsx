import {
  type Catalogue,
  describeTotal,
  gradeListings,
  NO_FILTERS,
} from '@auctionhouse/api-client'
import { useRouter } from 'expo-router'
import { useMemo } from 'react'
import { View } from 'react-native'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/ui/screen-state'
import { failureOf } from '@/lib/api/http'
import { LAYOUT, SPACE } from '@/theme/tokens'
import type { BrowseScope } from './browse-query'
import { DepartmentChips } from './department-chips'
import { DepartmentIndex } from './department-index'
import { HomeHero } from './home-hero'
import { HowItWorks } from './how-it-works'
import { ListingList } from './listing-list'
import { useBrowse } from './queries'
import { SectionHeading } from './section-heading'
import { TrustLines } from './trust-lines'

const EVERYTHING: BrowseScope = {}

export function HomeScreen({ catalogue }: { catalogue: Catalogue }) {
  const router = useRouter()
  const newest = useBrowse(EVERYTHING, NO_FILTERS)
  const firstPage = newest.data?.pages[0]
  const listings = useMemo(
    () => gradeListings(catalogue, firstPage?.listings ?? []),
    [catalogue, firstPage],
  )
  const total = firstPage?.total ?? 0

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
        title="No listings yet"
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
          <HomeHero />
          <TrustLines />
          <DepartmentChips verticals={catalogue.verticals} />
          <SectionHeading
            title="Just listed"
            {...(listings.length === 0
              ? {}
              : { link: { label: 'See all', href: '/search' } })}
          />
        </View>
      }
      footer={
        <View style={{ gap: LAYOUT.sectionGap }}>
          {total > listings.length ? (
            <Button
              label={`See all ${describeTotal(total)}`}
              variant={BUTTON_VARIANT.outline}
              onPress={() => router.navigate('/search')}
            />
          ) : null}
          <HowItWorks />
          <DepartmentIndex verticals={catalogue.verticals} />
        </View>
      }
    />
  )
}
