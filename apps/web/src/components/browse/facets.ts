import {
  type BrowseFilters,
  countNarrowingFilters,
} from '@auctionhouse/api-client'
import type {
  BrowsePage,
  ConditionGrade,
  FilterGroup,
  NavVertical,
} from '@auctionhouse/api-client'

const MIN_RESULTS_FOR_CONTROLS = 8
const MIN_FACET_OPTIONS = 2
const FIRST_PAGE = 1

export interface DepartmentOption {
  id: string
  name: string
  count: number | null
}

export interface BrowseFacets {
  departments: readonly DepartmentOption[]
  grades: readonly ConditionGrade[]
  groups: readonly FilterGroup[]
}

export const NO_FACETS: BrowseFacets = {
  departments: [],
  grades: [],
  groups: [],
}

export function showsControls(filters: BrowseFilters, total: number): boolean {
  return (
    total >= MIN_RESULTS_FOR_CONTROLS || countNarrowingFilters(filters) > 0
  )
}

function holdsEveryResult(page: BrowsePage): boolean {
  return page.page === FIRST_PAGE && page.listings.length === page.total
}

export function departmentOptions(
  verticals: readonly NavVertical[],
  page: BrowsePage,
): DepartmentOption[] {
  if (!holdsEveryResult(page)) {
    return verticals.map(({ id, name }) => ({ id, name, count: null }))
  }
  return verticals
    .map(({ id, name }) => ({
      id,
      name,
      count: page.listings.filter((listing) => listing.verticalId === id)
        .length,
    }))
    .filter((option) => option.count > 0)
}

export function usefulGrades(
  grades: readonly ConditionGrade[],
  selected: readonly string[],
): readonly ConditionGrade[] {
  return grades.length >= MIN_FACET_OPTIONS || selected.length > 0 ? grades : []
}

export function usefulGroups(
  groups: readonly FilterGroup[],
  selected: Readonly<Record<string, readonly string[]>>,
): FilterGroup[] {
  return groups.filter(
    (group) =>
      group.options.length >= MIN_FACET_OPTIONS ||
      (selected[group.key]?.length ?? 0) > 0,
  )
}
