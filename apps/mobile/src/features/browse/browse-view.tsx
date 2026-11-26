import {
  type BrowseFilters,
  type Catalogue,
  type CatalogueAttribute,
  type ConditionGrade,
  countNarrowingFilters,
  describeTotal,
  gradeListings,
  type Vertical,
} from '@auctionhouse/api-client'
import { type ReactElement, useMemo, useState } from 'react'
import { ErrorState, LoadingState } from '@/components/ui/screen-state'
import { failureOf } from '@/lib/api/http'
import { BrowseEmpty } from './browse-empty'
import { showsTools, withoutNarrowingFilters } from './browse-facets'
import type { BrowseScope } from './browse-query'
import { BrowseToolbar } from './browse-toolbar'
import { FilterSheet } from './filter-sheet'
import { ListingList } from './listing-list'
import { useBrowse } from './queries'
import { SortSheet } from './sort-sheet'

const NO_GRADES: readonly ConditionGrade[] = []
const NO_DEFINITIONS: readonly CatalogueAttribute[] = []
const NO_DEPARTMENTS: readonly Vertical[] = []
const UPDATING = 'Updating listings'

const PANEL = { none: 'none', filter: 'filter', sort: 'sort' } as const
type Panel = (typeof PANEL)[keyof typeof PANEL]

interface BrowseViewProps {
  catalogue: Catalogue
  scope: BrowseScope
  filters: BrowseFilters
  onFiltersChange: (filters: BrowseFilters) => void
  header?: ReactElement | null
  grades?: readonly ConditionGrade[]
  definitions?: readonly CatalogueAttribute[]
  emptyTitle?: string
  onDepartment?: (verticalId: string, filters: BrowseFilters) => void
}

export function BrowseView({
  catalogue,
  scope,
  filters,
  onFiltersChange,
  header = null,
  grades = NO_GRADES,
  definitions = NO_DEFINITIONS,
  emptyTitle = 'No listings here yet',
  onDepartment,
}: BrowseViewProps) {
  const [panel, setPanel] = useState<Panel>(PANEL.none)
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

  const hasTools = first !== undefined && showsTools(filters, first.total)

  function close() {
    setPanel(PANEL.none)
  }

  function apply(next: BrowseFilters) {
    close()
    onFiltersChange(next)
  }

  function summary(): string {
    if (first === undefined || first.total === 0) {
      return ''
    }
    return browse.isPlaceholderData ? UPDATING : describeTotal(first.total)
  }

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
    return (
      <BrowseEmpty
        filters={filters}
        fallbackTitle={emptyTitle}
        onClearFilters={() => onFiltersChange(withoutNarrowingFilters(filters))}
      />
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
          if (
            browse.hasNextPage &&
            !browse.isFetchingNextPage &&
            !browse.isPlaceholderData
          ) {
            void browse.fetchNextPage()
          }
        }}
        empty={emptyState()}
        header={header}
        stickyBar={
          hasTools || first?.total !== 0 ? (
            <BrowseToolbar
              summary={summary()}
              showsTools={hasTools}
              filterCount={countNarrowingFilters(filters)}
              sort={first?.sort ?? filters.sort}
              onFilter={() => setPanel(PANEL.filter)}
              onSort={() => setPanel(PANEL.sort)}
            />
          ) : null
        }
      />
      <FilterSheet
        visible={panel === PANEL.filter}
        scope={scope}
        filters={filters}
        grades={grades}
        definitions={definitions}
        departments={onDepartment === undefined ? NO_DEPARTMENTS : catalogue.verticals}
        onDepartment={(verticalId, draft) => {
          close()
          onDepartment?.(verticalId, draft)
        }}
        onApply={apply}
        onClose={close}
      />
      <SortSheet
        visible={panel === PANEL.sort}
        filters={filters}
        current={first?.sort ?? filters.sort}
        onApply={apply}
        onClose={close}
      />
    </>
  )
}
