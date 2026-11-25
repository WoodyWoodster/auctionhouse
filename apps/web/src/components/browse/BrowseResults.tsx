import { ListingGrid } from '#/components/listings/ListingGrid'
import { type BrowseFilters, describeTotal } from '@auctionhouse/api-client'
import type { BrowsePage } from '@auctionhouse/api-client'
import { BrowseEmptyState } from './BrowseEmptyState'
import { BrowsePagination } from './BrowsePagination'
import { SortSelect } from './SortSelect'

interface BrowseResultsProps {
  filters: BrowseFilters
  page: BrowsePage
  scopeName: string | null
  onApply: (filters: BrowseFilters) => void
  heading?: string
}

export function BrowseResults({
  filters,
  page,
  scopeName,
  onApply,
  heading,
}: BrowseResultsProps) {
  return (
    <section aria-label={heading ?? 'Listings'} className="min-w-0">
      {heading === undefined ? null : (
        <h2 className="mb-3 font-display text-2xl font-bold tracking-tight">
          {heading}
        </h2>
      )}
      <div className="mb-5 flex min-h-11 flex-wrap items-center justify-between gap-3 border-b pb-3">
        <p role="status" className="font-semibold tabular-nums">
          {describeTotal(page.total)}
        </p>
        {page.total > 1 ? (
          <SortSelect filters={filters} current={page.sort} onApply={onApply} />
        ) : null}
      </div>
      {page.listings.length === 0 ? (
        <BrowseEmptyState filters={filters} scopeName={scopeName} />
      ) : (
        <ListingGrid listings={page.listings} columns="browse" />
      )}
      <BrowsePagination filters={filters} page={page} />
    </section>
  )
}
