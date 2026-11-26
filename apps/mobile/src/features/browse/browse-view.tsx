import {
  type BrowseFilters,
  type Catalogue,
  type CatalogueAttribute,
  type ConditionGrade,
  countNarrowingFilters,
  describeTotal,
  gradeListings,
  hasCriteria,
  NO_FILTERS,
  SORT_LABEL,
} from '@auctionhouse/api-client'
import { type ReactElement, useMemo, useState } from 'react'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/ui/screen-state'
import { failureOf } from '@/lib/api/http'
import { SPACE } from '@/theme/tokens'
import { type BrowseScope, toFilterGroups } from './browse-query'
import { FilterSheet } from './filter-sheet'
import { ListingList } from './listing-list'
import { useBrowse } from './queries'

const NO_GRADES: readonly ConditionGrade[] = []
const NO_DEFINITIONS: readonly CatalogueAttribute[] = []

interface BrowseViewProps {
  catalogue: Catalogue
  scope: BrowseScope
  filters: BrowseFilters
  onFiltersChange: (filters: BrowseFilters) => void
  header?: ReactElement | null
  grades?: readonly ConditionGrade[]
  definitions?: readonly CatalogueAttribute[]
  emptyTitle?: string
}

function filterButtonLabel(filters: BrowseFilters): string {
  const count = countNarrowingFilters(filters)
  return count === 0 ? 'Filter and sort' : `Filter and sort (${count})`
}

export function BrowseView({
  catalogue,
  scope,
  filters,
  onFiltersChange,
  header = null,
  grades = NO_GRADES,
  definitions = NO_DEFINITIONS,
  emptyTitle = 'Nothing is listed here yet.',
}: BrowseViewProps) {
  const [isFiltering, setIsFiltering] = useState(false)
  const browse = useBrowse(scope, filters)
  const first = browse.data?.pages[0]
  const listings = useMemo(
    () =>
      gradeListings(
        catalogue,
        browse.data?.pages.flatMap((page) => page.listings) ?? [],
      ),
    [catalogue, browse.data],
  )
  const filterGroups = useMemo(
    () => toFilterGroups(first?.facets ?? [], definitions, filters.attributes),
    [first, definitions, filters.attributes],
  )

  function emptyState(): ReactElement {
    if (browse.isPending) {
      return <LoadingState label="Loading listings" />
    }
    if (browse.isError) {
      return (
        <ErrorState
          failure={failureOf(browse.error)}
          onRetry={() => void browse.refetch()}
        />
      )
    }
    return hasCriteria(filters) ? (
      <EmptyState
        icon="filter"
        title="No listings match."
        message="Try fewer filters or a different search."
        action={
          <Button
            label="Clear filters"
            variant={BUTTON_VARIANT.outline}
            onPress={() => onFiltersChange({ ...NO_FILTERS, query: filters.query })}
          />
        }
      />
    ) : (
      <EmptyState icon="tag" title={emptyTitle} />
    )
  }

  return (
    <>
      <ListingList
        listings={listings}
        isRefreshing={browse.isRefetching && !browse.isFetchingNextPage}
        onRefresh={() => void browse.refetch()}
        isLoadingMore={browse.isFetchingNextPage}
        onEndReached={() => {
          if (browse.hasNextPage && !browse.isFetchingNextPage) {
            void browse.fetchNextPage()
          }
        }}
        empty={emptyState()}
        header={
          <View style={{ gap: SPACE.lg }}>
            {header}
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: SPACE.sm,
              }}
            >
              <View style={{ flexShrink: 1, gap: SPACE.xxs }}>
                <AppText
                  variant="label"
                  tabular
                  accessibilityLiveRegion="polite"
                >
                  {first === undefined ? ' ' : describeTotal(first.total)}
                </AppText>
                {first === undefined ? null : (
                  <AppText variant="small" tone="muted">
                    {SORT_LABEL[first.sort]}
                  </AppText>
                )}
              </View>
              <Button
                label={filterButtonLabel(filters)}
                icon="filter"
                variant={
                  countNarrowingFilters(filters) === 0
                    ? BUTTON_VARIANT.outline
                    : BUTTON_VARIANT.secondary
                }
                onPress={() => setIsFiltering(true)}
              />
            </View>
          </View>
        }
      />
      <FilterSheet
        visible={isFiltering}
        filters={filters}
        grades={grades}
        filterGroups={filterGroups}
        onClose={() => setIsFiltering(false)}
        onApply={(next) => {
          setIsFiltering(false)
          onFiltersChange(next)
        }}
      />
    </>
  )
}
