import { parseDollars } from '#/lib/money'

export const LISTING_SORT = {
  newest: 'newest',
  priceLowToHigh: 'price_asc',
  priceHighToLow: 'price_desc',
  relevance: 'relevance',
} as const
export type ListingSort = (typeof LISTING_SORT)[keyof typeof LISTING_SORT]

export const SORT_LABEL: Record<ListingSort, string> = {
  [LISTING_SORT.newest]: 'Newest first',
  [LISTING_SORT.priceLowToHigh]: 'Price, low to high',
  [LISTING_SORT.priceHighToLow]: 'Price, high to low',
  [LISTING_SORT.relevance]: 'Best match',
}

export const BROWSE_PARAM = {
  query: 'q',
  grade: 'grade',
  minPrice: 'min_price',
  maxPrice: 'max_price',
  sort: 'sort',
  page: 'page',
} as const

export const ATTRIBUTE_PARAM_PREFIX = 'attr.'

export const BROWSE_LIMITS = {
  queryMaxLength: 120,
  maxPage: 500,
  maxAttributeKeys: 24,
  maxValuesPerFilter: 20,
  maxValueLength: 200,
  maxKeyLength: 60,
} as const

const FIRST_PAGE = 1
const WHOLE_NUMBER_PATTERN = /^\d+$/

export type BrowseSearch = Record<string, string | string[]>

export interface BrowseFilters {
  query: string
  grades: string[]
  attributes: Record<string, string[]>
  minPrice: string
  maxPrice: string
  sort: ListingSort | null
  page: number
}

export const NO_FILTERS: BrowseFilters = {
  query: '',
  grades: [],
  attributes: {},
  minPrice: '',
  maxPrice: '',
  sort: null,
  page: FIRST_PAGE,
}

function texts(raw: unknown): string[] {
  const items = Array.isArray(raw) ? raw : [raw]
  const found = items.flatMap((item) =>
    typeof item === 'string' || typeof item === 'number' ? [String(item)] : [],
  )
  return [...new Set(found)]
    .filter(
      (item) => item !== '' && item.length <= BROWSE_LIMITS.maxValueLength,
    )
    .slice(0, BROWSE_LIMITS.maxValuesPerFilter)
}

function firstText(raw: unknown): string {
  return texts(raw)[0]?.trim() ?? ''
}

function amount(raw: unknown): string {
  const value = firstText(raw)
  return parseDollars(value) === null ? '' : value
}

function sortFrom(raw: unknown): ListingSort | null {
  const value = firstText(raw)
  return (
    Object.values(LISTING_SORT).find((candidate) => candidate === value) ?? null
  )
}

function pageFrom(raw: unknown): number {
  const value = firstText(raw)
  if (!WHOLE_NUMBER_PATTERN.test(value)) {
    return FIRST_PAGE
  }
  return Math.min(Math.max(Number(value), FIRST_PAGE), BROWSE_LIMITS.maxPage)
}

function attributesFrom(raw: Record<string, unknown>): Record<string, string[]> {
  const entries = Object.entries(raw)
    .filter(([name]) => name.startsWith(ATTRIBUTE_PARAM_PREFIX))
    .map(
      ([name, value]) =>
        [name.slice(ATTRIBUTE_PARAM_PREFIX.length), texts(value)] as const,
    )
    .filter(
      ([key, values]) =>
        key !== '' &&
        key.length <= BROWSE_LIMITS.maxKeyLength &&
        values.length > 0,
    )
    .slice(0, BROWSE_LIMITS.maxAttributeKeys)
  return Object.fromEntries(entries)
}

export function readBrowseFilters(raw: Record<string, unknown>): BrowseFilters {
  return {
    query: firstText(raw[BROWSE_PARAM.query]).slice(
      0,
      BROWSE_LIMITS.queryMaxLength,
    ),
    grades: texts(raw[BROWSE_PARAM.grade]),
    attributes: attributesFrom(raw),
    minPrice: amount(raw[BROWSE_PARAM.minPrice]),
    maxPrice: amount(raw[BROWSE_PARAM.maxPrice]),
    sort: sortFrom(raw[BROWSE_PARAM.sort]),
    page: pageFrom(raw[BROWSE_PARAM.page]),
  }
}

export function toBrowseSearch(filters: BrowseFilters): BrowseSearch {
  const search: BrowseSearch = {}
  const query = filters.query.trim()
  if (query !== '') {
    search[BROWSE_PARAM.query] = query
  }
  if (filters.grades.length > 0) {
    search[BROWSE_PARAM.grade] = filters.grades
  }
  for (const [key, values] of Object.entries(filters.attributes)) {
    if (values.length > 0) {
      search[`${ATTRIBUTE_PARAM_PREFIX}${key}`] = values
    }
  }
  if (filters.minPrice.trim() !== '') {
    search[BROWSE_PARAM.minPrice] = filters.minPrice.trim()
  }
  if (filters.maxPrice.trim() !== '') {
    search[BROWSE_PARAM.maxPrice] = filters.maxPrice.trim()
  }
  if (filters.sort !== null) {
    search[BROWSE_PARAM.sort] = filters.sort
  }
  if (filters.page > FIRST_PAGE) {
    search[BROWSE_PARAM.page] = String(filters.page)
  }
  return search
}

export function normalizeBrowseSearch(raw: Record<string, unknown>): BrowseSearch {
  return toBrowseSearch(readBrowseFilters(raw))
}

export function toggleValue(values: readonly string[], value: string): string[] {
  return values.includes(value)
    ? values.filter((candidate) => candidate !== value)
    : [...values, value]
}

export function onFirstPage(filters: BrowseFilters): BrowseFilters {
  return { ...filters, page: FIRST_PAGE }
}

export function queryOnly(query: string): BrowseSearch {
  return toBrowseSearch({ ...NO_FILTERS, query })
}

export function countNarrowingFilters(filters: BrowseFilters): number {
  return (
    filters.grades.length +
    Object.values(filters.attributes).reduce(
      (total, values) => total + values.length,
      0,
    ) +
    (filters.minPrice === '' ? 0 : 1) +
    (filters.maxPrice === '' ? 0 : 1)
  )
}

export function hasCriteria(filters: BrowseFilters): boolean {
  return filters.query !== '' || countNarrowingFilters(filters) > 0
}

export function sortChoices(filters: BrowseFilters): ListingSort[] {
  return Object.values(LISTING_SORT).filter(
    (sort) => sort !== LISTING_SORT.relevance || filters.query !== '',
  )
}

export function pageCount(total: number, pageSize: number): number {
  return Math.min(
    Math.max(Math.ceil(total / pageSize), FIRST_PAGE),
    BROWSE_LIMITS.maxPage,
  )
}

export function describeTotal(total: number): string {
  return total === 1 ? '1 listing' : `${total} listings`
}
