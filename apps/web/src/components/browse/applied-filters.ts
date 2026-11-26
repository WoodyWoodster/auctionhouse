import { Currency } from '@auctionhouse/domain'
import {
  type BrowseFilters,
  formatMoney,
  NO_FILTERS,
  onFirstPage,
  parseDollars,
  toggleValue,
} from '@auctionhouse/api-client'
import type { BrowseFacets } from './facets'

const FILTER_KIND = {
  query: 'query',
  grade: 'grade',
  attribute: 'attribute',
  price: 'price',
} as const

export interface AppliedFilter {
  key: string
  label: string
  without: BrowseFilters
}

interface AppliedFilterOptions {
  filters: BrowseFilters
  facets: BrowseFacets
  includesQuery: boolean
}

function dollars(amount: string): string {
  const minorUnits = parseDollars(amount)
  return minorUnits === null ? amount : formatMoney(minorUnits, Currency.USD)
}

function priceLabel({ minPrice, maxPrice }: BrowseFilters): string | null {
  if (minPrice !== '' && maxPrice !== '') {
    return `${dollars(minPrice)} to ${dollars(maxPrice)}`
  }
  if (minPrice !== '') {
    return `${dollars(minPrice)} or more`
  }
  return maxPrice === '' ? null : `Up to ${dollars(maxPrice)}`
}

export function appliedFilters({
  filters,
  facets,
  includesQuery,
}: AppliedFilterOptions): AppliedFilter[] {
  const applied: AppliedFilter[] = []
  if (includesQuery && filters.query !== '') {
    applied.push({
      key: FILTER_KIND.query,
      label: `Search: "${filters.query}"`,
      without: { ...filters, query: '' },
    })
  }
  for (const grade of filters.grades) {
    const label =
      facets.grades.find((candidate) => candidate.id === grade)?.label ?? grade
    applied.push({
      key: `${FILTER_KIND.grade}:${grade}`,
      label: `Condition: ${label}`,
      without: { ...filters, grades: toggleValue(filters.grades, grade) },
    })
  }
  for (const [key, values] of Object.entries(filters.attributes)) {
    const group = facets.groups.find((candidate) => candidate.key === key)
    for (const value of values) {
      const shown =
        group === undefined || group.unit === null
          ? value
          : `${value} ${group.unit}`
      applied.push({
        key: `${FILTER_KIND.attribute}:${key}:${value}`,
        label: `${group?.label ?? key}: ${shown}`,
        without: {
          ...filters,
          attributes: {
            ...filters.attributes,
            [key]: toggleValue(values, value),
          },
        },
      })
    }
  }
  const price = priceLabel(filters)
  if (price !== null) {
    applied.push({
      key: FILTER_KIND.price,
      label: `Price: ${price}`,
      without: { ...filters, minPrice: '', maxPrice: '' },
    })
  }
  return applied.map((filter) => ({
    ...filter,
    without: onFirstPage(filter.without),
  }))
}

export function withoutNarrowingFilters(filters: BrowseFilters): BrowseFilters {
  return onFirstPage({
    ...filters,
    grades: [],
    attributes: {},
    minPrice: '',
    maxPrice: '',
  })
}

export function withoutAppliedFilters(
  filters: BrowseFilters,
  includesQuery: boolean,
): BrowseFilters {
  return includesQuery
    ? { ...NO_FILTERS, sort: filters.sort }
    : withoutNarrowingFilters(filters)
}
