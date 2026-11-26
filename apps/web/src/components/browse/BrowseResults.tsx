import type { ComponentProps } from 'react'
import { GRID_PLACE, ListingGrid } from '#/components/listings/ListingGrid'
import type { BrowseFilters, BrowsePage } from '@auctionhouse/api-client'
import type { AppliedFilter } from './applied-filters'
import { AppliedFilters } from './AppliedFilters'
import { BrowseEmptyState } from './BrowseEmptyState'
import { BrowsePagination } from './BrowsePagination'

interface BrowseResultsProps {
  filters: BrowseFilters
  page: BrowsePage
  scopeName: string | null
  applied: readonly AppliedFilter[]
  cleared: BrowseFilters
  columns: ComponentProps<typeof ListingGrid>['columns']
}

export function BrowseResults({
  filters,
  page,
  scopeName,
  applied,
  cleared,
  columns,
}: BrowseResultsProps) {
  return (
    <section aria-label="Listings" className="min-w-0">
      <AppliedFilters applied={applied} cleared={cleared} className="mb-4" />
      {page.listings.length === 0 ? (
        <BrowseEmptyState filters={filters} scopeName={scopeName} />
      ) : (
        <ListingGrid
          listings={page.listings}
          columns={columns}
          place={GRID_PLACE.top}
        />
      )}
      <BrowsePagination filters={filters} page={page} />
    </section>
  )
}
