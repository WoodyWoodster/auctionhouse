import {
  ATTRIBUTE_PARAM_PREFIX,
  BROWSE_PARAM,
  type BrowseFilters,
  type BrowseResult,
  type CatalogueAttribute,
  type FilterGroup,
  parseDollars,
} from '@auctionhouse/api-client'

const SCOPE_PARAM = {
  vertical: 'vertical',
  category: 'category',
  seller: 'seller',
} as const

const MIN_FACET_OPTIONS = 2

export interface BrowseScope {
  verticalId?: string
  categoryId?: string
  sellerId?: string
}

function appendAmount(query: URLSearchParams, name: string, dollars: string) {
  const minorUnits = parseDollars(dollars)
  if (minorUnits !== null) {
    query.append(name, String(minorUnits))
  }
}

export function browseQuery(
  scope: BrowseScope,
  filters: BrowseFilters,
  page: number,
): URLSearchParams {
  const query = new URLSearchParams()
  if (scope.categoryId !== undefined) {
    query.append(SCOPE_PARAM.category, scope.categoryId)
  } else if (scope.verticalId !== undefined) {
    query.append(SCOPE_PARAM.vertical, scope.verticalId)
  }
  if (scope.sellerId !== undefined) {
    query.append(SCOPE_PARAM.seller, scope.sellerId)
  }
  const text = filters.query.trim()
  if (text !== '') {
    query.append(BROWSE_PARAM.query, text)
  }
  for (const grade of filters.grades) {
    query.append(BROWSE_PARAM.grade, grade)
  }
  for (const [key, values] of Object.entries(filters.attributes)) {
    for (const value of values) {
      query.append(`${ATTRIBUTE_PARAM_PREFIX}${key}`, value)
    }
  }
  appendAmount(query, BROWSE_PARAM.minPrice, filters.minPrice)
  appendAmount(query, BROWSE_PARAM.maxPrice, filters.maxPrice)
  if (filters.sort !== null) {
    query.append(BROWSE_PARAM.sort, filters.sort)
  }
  query.append(BROWSE_PARAM.page, String(page))
  return query
}

export function toFilterGroups(
  facets: BrowseResult['facets'],
  definitions: readonly CatalogueAttribute[],
  selected: Readonly<Record<string, readonly string[]>>,
): FilterGroup[] {
  return definitions
    .filter((definition) => definition.facetable)
    .flatMap((definition) => {
      const counted =
        facets.find((facet) => facet.key === definition.key)?.options ?? []
      const uncounted = (selected[definition.key] ?? [])
        .filter((value) => !counted.some((option) => option.value === value))
        .map((value) => ({ value, count: 0 }))
      const options = [...counted, ...uncounted]
      const isUseful =
        options.length >= MIN_FACET_OPTIONS ||
        (selected[definition.key]?.length ?? 0) > 0
      return !isUseful
        ? []
        : [
            {
              key: definition.key,
              label: definition.label,
              unit: definition.unit,
              options,
            },
          ]
    })
}

export function validatePriceRange(filters: BrowseFilters): string | null {
  const amounts = [filters.minPrice, filters.maxPrice].map((value) =>
    value.trim() === '' ? undefined : parseDollars(value),
  )
  if (amounts.includes(null)) {
    return 'Enter prices in dollars and cents, like 24 or 24.50.'
  }
  const [min, max] = amounts
  return typeof min === 'number' && typeof max === 'number' && min > max
    ? 'The lowest price is above the highest price. Swap them or clear one.'
    : null
}
