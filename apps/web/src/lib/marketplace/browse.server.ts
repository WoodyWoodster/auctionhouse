import { parseDollars } from '@auctionhouse/api-client'
import { API_PATH } from '@auctionhouse/api-client'
import { findPublic } from './api.server'
import {
  ATTRIBUTE_PARAM_PREFIX,
  BROWSE_PARAM,
  type BrowseFilters,
} from '@auctionhouse/api-client'
import { gradeListings } from '@auctionhouse/api-client'
import { readBrowseBody } from '@auctionhouse/api-client'
import type {
  BrowsePage,
  BrowseResult,
  Catalogue,
  CatalogueAttribute,
  FilterGroup,
} from '@auctionhouse/api-client'

const SCOPE_PARAM = {
  vertical: 'vertical',
  category: 'category',
  seller: 'seller',
} as const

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

function browseQuery(scope: BrowseScope, filters: BrowseFilters): URLSearchParams {
  const query = new URLSearchParams()
  if (scope.categoryId !== undefined) {
    query.append(SCOPE_PARAM.category, scope.categoryId)
  } else if (scope.verticalId !== undefined) {
    query.append(SCOPE_PARAM.vertical, scope.verticalId)
  }
  if (scope.sellerId !== undefined) {
    query.append(SCOPE_PARAM.seller, scope.sellerId)
  }
  if (filters.query !== '') {
    query.append(BROWSE_PARAM.query, filters.query)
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
  query.append(BROWSE_PARAM.page, String(filters.page))
  return query
}

export function loadBrowse(
  scope: BrowseScope,
  filters: BrowseFilters,
): Promise<BrowseResult | null> {
  return findPublic(API_PATH.browse(browseQuery(scope, filters)), readBrowseBody)
}

export function toBrowsePage(
  catalogue: Catalogue,
  result: BrowseResult,
): BrowsePage {
  return {
    listings: gradeListings(catalogue, result.listings),
    total: result.total,
    page: result.page,
    pageSize: result.pageSize,
    sort: result.sort,
  }
}

export function toFilterGroups(
  result: BrowseResult,
  definitions: readonly CatalogueAttribute[],
  selected: Readonly<Record<string, readonly string[]>>,
): FilterGroup[] {
  return definitions
    .filter((definition) => definition.facetable)
    .flatMap((definition) => {
      const counted =
        result.facets.find((facet) => facet.key === definition.key)?.options ??
        []
      const uncounted = (selected[definition.key] ?? [])
        .filter((value) => !counted.some((option) => option.value === value))
        .map((value) => ({ value, count: 0 }))
      const options = [...counted, ...uncounted]
      return options.length === 0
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
