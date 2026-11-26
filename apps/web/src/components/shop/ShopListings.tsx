import { useId } from 'react'
import { BrowsePagination } from '#/components/browse/BrowsePagination'
import { SortControl } from '#/components/browse/SortControl'
import { GRID_PLACE, ListingGrid } from '#/components/listings/ListingGrid'
import { EmptyState } from '#/components/site/EmptyState'
import {
  type BrowseFilters,
  type BrowsePage,
  describeTotal,
} from '@auctionhouse/api-client'
import { SECTION_TITLE_CLASS } from '#/lib/layout'

interface ShopListingsProps {
  shopName: string
  filters: BrowseFilters
  page: BrowsePage
  onApply: (filters: BrowseFilters) => void
}

export function ShopListings({
  shopName,
  filters,
  page,
  onApply,
}: ShopListingsProps) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId}>
      <div className="mb-4 flex min-h-10 items-center justify-between gap-x-6">
        <div className="flex items-baseline gap-x-3">
          <h2 id={headingId} className={SECTION_TITLE_CLASS}>
            For sale
          </h2>
          <p
            role="status"
            className="type-ui text-muted-foreground tabular-nums"
          >
            {describeTotal(page.total)}
          </p>
        </div>
        {page.total > 1 ? (
          <SortControl filters={filters} current={page.sort} onApply={onApply} />
        ) : null}
      </div>
      {page.listings.length === 0 ? (
        <EmptyState title="Nothing for sale right now" titleAs="h3">
          {shopName} has no listings at the moment.
        </EmptyState>
      ) : (
        <ListingGrid
          listings={page.listings}
          columns="wide"
          place={GRID_PLACE.top}
        />
      )}
      <BrowsePagination filters={filters} page={page} />
    </section>
  )
}
