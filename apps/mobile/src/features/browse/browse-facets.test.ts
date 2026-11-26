import {
  type BrowseResult,
  LISTING_SORT,
  type Listing,
  NO_FILTERS,
  type Vertical,
} from '@auctionhouse/api-client'
import { describe, expect, it } from 'vitest'
import {
  carriedSearch,
  departmentOptions,
  emptyCopy,
  showsTools,
  usefulGrades,
  withoutNarrowingFilters,
} from './browse-facets'

const FALLBACK = 'No listings here yet'

const VERTICALS: Vertical[] = [
  { id: 'fashion', name: 'Fashion', description: '', declaration: null, minPhotos: 1 },
  { id: 'handmade', name: 'Handmade', description: '', declaration: null, minPhotos: 1 },
]

function listingIn(verticalId: string, id: string): Listing {
  return {
    id,
    sellerId: 'seller',
    title: 'Item',
    description: '',
    verticalId,
    categoryId: `${verticalId}/other`,
    condition: 'used',
    conditionGrade: 'good',
    attributes: {},
    status: 'active',
    currency: 'usd',
    priceMinorUnits: 1000,
    shippingMinorUnits: 0,
    quantity: 1,
    images: [],
  }
}

function resultOf(listings: Listing[], total: number): BrowseResult {
  return {
    listings,
    total,
    page: 1,
    pageSize: 48,
    sort: LISTING_SORT.newest,
    facets: [],
  }
}

describe('showsTools', () => {
  it('hides filter and sort for a handful of unfiltered results', () => {
    expect(showsTools(NO_FILTERS, 7)).toBe(false)
    expect(showsTools(NO_FILTERS, 8)).toBe(true)
  })

  it('keeps them while a filter is applied so it can be removed', () => {
    expect(showsTools({ ...NO_FILTERS, grades: ['good'] }, 0)).toBe(true)
  })
})

describe('withoutNarrowingFilters', () => {
  it('keeps the search and the sort order', () => {
    const cleared = withoutNarrowingFilters({
      ...NO_FILTERS,
      query: 'strat',
      sort: LISTING_SORT.priceLowToHigh,
      grades: ['good'],
      minPrice: '10',
      attributes: { brand: ['Fender'] },
    })
    expect(cleared).toEqual({
      ...NO_FILTERS,
      query: 'strat',
      sort: LISTING_SORT.priceLowToHigh,
    })
  })
})

describe('carriedSearch', () => {
  it('takes the search and price range into a department, and nothing else', () => {
    expect(
      carriedSearch({
        ...NO_FILTERS,
        query: 'strat',
        minPrice: '100',
        grades: ['good'],
        sort: LISTING_SORT.newest,
      }),
    ).toEqual({ q: 'strat', min_price: '100' })
  })
})

describe('departmentOptions', () => {
  it('offers every department without counts when results span pages', () => {
    const options = departmentOptions(
      VERTICALS,
      resultOf([listingIn('handmade', 'a')], 60),
    )
    expect(options).toEqual([
      { id: 'fashion', name: 'Fashion', count: null },
      { id: 'handmade', name: 'Handmade', count: null },
    ])
  })

  it('counts and keeps only departments with matches when every result is loaded', () => {
    const options = departmentOptions(
      VERTICALS,
      resultOf([listingIn('handmade', 'a'), listingIn('handmade', 'b')], 2),
    )
    expect(options).toEqual([{ id: 'handmade', name: 'Handmade', count: 2 }])
  })

  it('offers every department before results arrive', () => {
    expect(departmentOptions(VERTICALS, undefined)).toHaveLength(2)
  })
})

describe('usefulGrades', () => {
  const grade = {
    id: 'good',
    verticalId: 'fashion',
    label: 'Good',
    description: '',
    condition: 'used',
  } as const

  it('drops a condition filter with a single choice unless it is selected', () => {
    expect(usefulGrades([grade], [])).toEqual([])
    expect(usefulGrades([grade], ['good'])).toEqual([grade])
  })
})

describe('emptyCopy', () => {
  it('names the search that found nothing', () => {
    expect(emptyCopy({ ...NO_FILTERS, query: 'strat' }, FALLBACK).title).toBe(
      'No results for "strat"',
    )
  })

  it('points at the filters when they are the cause', () => {
    expect(emptyCopy({ ...NO_FILTERS, maxPrice: '5' }, FALLBACK).title).toBe(
      'No listings match these filters',
    )
  })

  it('falls back to the screen wording when nothing was asked for', () => {
    expect(emptyCopy(NO_FILTERS, FALLBACK)).toEqual({ title: FALLBACK })
  })
})
