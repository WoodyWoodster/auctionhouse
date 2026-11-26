import {
  type CatalogueAttribute,
  type Facet,
  LISTING_SORT,
  NO_FILTERS,
} from '@auctionhouse/api-client'
import { AttributeType } from '@auctionhouse/domain'
import { describe, expect, it } from 'vitest'
import { browseQuery, toFilterGroups, validatePriceRange } from './browse-query'

const BRAND: CatalogueAttribute = {
  verticalId: 'music-gear',
  key: 'brand',
  label: 'Brand',
  type: AttributeType.Text,
  categoryId: null,
  required: false,
  facetable: true,
  options: null,
  unit: null,
  min: null,
  max: null,
}

function brandFacet(...values: string[]): Facet {
  return {
    key: BRAND.key,
    label: BRAND.label,
    type: BRAND.type,
    unit: null,
    options: values.map((value) => ({ value, count: 1 })),
  }
}

describe('browseQuery', () => {
  it('asks for a page of everything when nothing is chosen', () => {
    expect(browseQuery({}, NO_FILTERS, 1).toString()).toBe('page=1')
  })

  it('prefers the category over its vertical and converts prices to minor units', () => {
    const query = browseQuery(
      { verticalId: 'music-gear', categoryId: 'music-gear/guitars' },
      {
        ...NO_FILTERS,
        query: ' strat ',
        grades: ['excellent', 'good'],
        attributes: { brand: ['Fender'] },
        minPrice: '100',
        maxPrice: '2500.50',
        sort: LISTING_SORT.priceLowToHigh,
      },
      3,
    )

    expect(query.getAll('category')).toEqual(['music-gear/guitars'])
    expect(query.has('vertical')).toBe(false)
    expect(query.get('q')).toBe('strat')
    expect(query.getAll('grade')).toEqual(['excellent', 'good'])
    expect(query.getAll('attr.brand')).toEqual(['Fender'])
    expect(query.get('min_price')).toBe('10000')
    expect(query.get('max_price')).toBe('250050')
    expect(query.get('sort')).toBe('price_asc')
    expect(query.get('page')).toBe('3')
  })

  it('scopes to a seller', () => {
    expect(browseQuery({ sellerId: 'abc' }, NO_FILTERS, 1).get('seller')).toBe(
      'abc',
    )
  })
})

describe('validatePriceRange', () => {
  it('accepts empty and ordered ranges', () => {
    expect(validatePriceRange(NO_FILTERS)).toBeNull()
    expect(
      validatePriceRange({ ...NO_FILTERS, minPrice: '5', maxPrice: '5.00' }),
    ).toBeNull()
  })

  it('rejects text that is not an amount', () => {
    expect(validatePriceRange({ ...NO_FILTERS, minPrice: 'cheap' })).not.toBeNull()
  })

  it('rejects a lowest price above the highest', () => {
    expect(
      validatePriceRange({ ...NO_FILTERS, minPrice: '50', maxPrice: '20' }),
    ).not.toBeNull()
  })
})

describe('toFilterGroups', () => {
  it('offers a filter once it has at least two values to choose between', () => {
    expect(toFilterGroups([brandFacet('Fender')], [BRAND], {})).toEqual([])
    expect(
      toFilterGroups([brandFacet('Fender', 'Gibson')], [BRAND], {}),
    ).toHaveLength(1)
  })

  it('keeps a selected value on offer even when nothing matches it now', () => {
    const [group] = toFilterGroups([], [BRAND], { brand: ['Fender'] })
    expect(group?.options).toEqual([{ value: 'Fender', count: 0 }])
  })
})
