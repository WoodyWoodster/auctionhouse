import {
  type BrowseFilters,
  type ListingSort,
  onFirstPage,
  sortChoices,
} from '@auctionhouse/api-client'

export function useSort(
  filters: BrowseFilters,
  onApply: (filters: BrowseFilters) => void,
) {
  const choices = sortChoices(filters)

  function change(value: string): ListingSort | null {
    const sort = choices.find((choice) => choice === value) ?? null
    if (sort !== null) {
      onApply(onFirstPage({ ...filters, sort }))
    }
    return sort
  }

  return { choices, change }
}
