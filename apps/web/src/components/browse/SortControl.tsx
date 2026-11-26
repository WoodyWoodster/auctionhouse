import type { BrowseFilters, ListingSort } from '@auctionhouse/api-client'
import { SortSelect } from './SortSelect'
import { SortSheet } from './SortSheet'

interface SortControlProps {
  filters: BrowseFilters
  current: ListingSort
  onApply: (filters: BrowseFilters) => void
}

export function SortControl(props: SortControlProps) {
  return (
    <>
      <SortSheet {...props} className="lg:hidden" />
      <SortSelect {...props} className="hidden lg:flex" />
    </>
  )
}
