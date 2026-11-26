import {
  type BrowseFilters,
  type BrowseResult,
  type BrowseSearch,
  type ConditionGrade,
  countNarrowingFilters,
  NO_FILTERS,
  toBrowseSearch,
  type Vertical,
} from '@auctionhouse/api-client'

const FIRST_PAGE = 1
const MIN_RESULTS_FOR_TOOLS = 8
const MIN_GRADE_CHOICES = 2

export function usefulGrades(
  grades: readonly ConditionGrade[],
  selected: readonly string[],
): readonly ConditionGrade[] {
  return grades.length >= MIN_GRADE_CHOICES || selected.length > 0 ? grades : []
}

export function showsTools(filters: BrowseFilters, total: number): boolean {
  return total >= MIN_RESULTS_FOR_TOOLS || countNarrowingFilters(filters) > 0
}

export function withoutNarrowingFilters(filters: BrowseFilters): BrowseFilters {
  return { ...NO_FILTERS, query: filters.query, sort: filters.sort }
}

export function carriedSearch(filters: BrowseFilters): BrowseSearch {
  return toBrowseSearch({
    ...NO_FILTERS,
    query: filters.query,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
  })
}

export interface DepartmentOption {
  id: string
  name: string
  count: number | null
}

export function departmentOptions(
  verticals: readonly Vertical[],
  result: BrowseResult | undefined,
): DepartmentOption[] {
  const holdsEveryResult =
    result !== undefined &&
    result.page === FIRST_PAGE &&
    result.listings.length === result.total
  if (!holdsEveryResult) {
    return verticals.map(({ id, name }) => ({ id, name, count: null }))
  }
  return verticals
    .map(({ id, name }) => ({
      id,
      name,
      count: result.listings.filter((listing) => listing.verticalId === id)
        .length,
    }))
    .filter((option) => option.count > 0)
}

export interface EmptyCopy {
  title: string
  message?: string
}

export function emptyCopy(filters: BrowseFilters, fallbackTitle: string): EmptyCopy {
  const isNarrowed = countNarrowingFilters(filters) > 0
  if (filters.query !== '' && isNarrowed) {
    return {
      title: `No results for "${filters.query}" with these filters`,
      message: 'Remove a filter to see more, or check the spelling.',
    }
  }
  if (filters.query !== '') {
    return {
      title: `No results for "${filters.query}"`,
      message: 'Check the spelling or try a broader word.',
    }
  }
  return isNarrowed
    ? {
        title: 'No listings match these filters',
        message: 'Remove a filter to see more.',
      }
    : { title: fallbackTitle }
}
