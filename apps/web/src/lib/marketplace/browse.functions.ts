import { createServerFn } from '@tanstack/react-start'
import {
  type BrowseSearch,
  NO_FILTERS,
  readBrowseFilters,
} from '@auctionhouse/api-client'
import { loadBrowse, toBrowsePage, toFilterGroups } from './browse.server'
import {
  attributesForVertical,
  attributesInCategory,
  categoryTrail,
  childCategories,
  findCategory,
  findVertical,
  gradeListings,
  gradesFor,
} from '@auctionhouse/api-client'
import { loadCatalogue } from './catalogue.server'
import type { CategoryPage, HomePage, SearchPage } from '@auctionhouse/api-client'

const HOME_LISTING_COUNT = 12

interface CategoryPageInput {
  path: string
  search: BrowseSearch
}

export const getCategoryPage = createServerFn({ method: 'GET' })
  .validator((input: CategoryPageInput) => ({
    path: String(input.path),
    filters: readBrowseFilters({ ...input.search }),
  }))
  .handler(async ({ data }): Promise<CategoryPage | null> => {
    const catalogue = await loadCatalogue()
    const category =
      findVertical(catalogue, data.path) === null
        ? findCategory(catalogue, data.path)
        : null
    const vertical = findVertical(
      catalogue,
      category === null ? data.path : category.verticalId,
    )
    if (vertical === null) {
      return null
    }
    const result = await loadBrowse(
      category === null
        ? { verticalId: vertical.id }
        : { categoryId: category.id },
      data.filters,
    )
    if (result === null) {
      return null
    }
    const definitions =
      category === null
        ? attributesForVertical(catalogue, vertical.id).filter(
            (definition) => definition.categoryId === null,
          )
        : attributesInCategory(catalogue, category)
    return {
      vertical,
      category,
      trail: category === null ? [] : categoryTrail(catalogue, category),
      subcategories: childCategories(
        catalogue,
        vertical.id,
        category?.id ?? null,
      ),
      grades: gradesFor(catalogue, vertical.id),
      filterGroups: toFilterGroups(
        result,
        definitions,
        data.filters.attributes,
      ),
      page: toBrowsePage(catalogue, result),
    }
  })

export const getSearchPage = createServerFn({ method: 'GET' })
  .validator((search: BrowseSearch) => readBrowseFilters({ ...search }))
  .handler(async ({ data }): Promise<SearchPage | null> => {
    const [catalogue, result] = await Promise.all([
      loadCatalogue(),
      loadBrowse({}, { ...data, grades: [], attributes: {} }),
    ])
    if (result === null) {
      return null
    }
    return {
      verticals: catalogue.verticals.map(({ id, name }) => ({ id, name })),
      page: toBrowsePage(catalogue, result),
    }
  })

export const getHomePage = createServerFn({ method: 'GET' }).handler(
  async (): Promise<HomePage> => {
    const [catalogue, result] = await Promise.all([
      loadCatalogue(),
      loadBrowse({}, NO_FILTERS),
    ])
    return {
      verticals: catalogue.verticals,
      listings: gradeListings(
        catalogue,
        (result?.listings ?? []).slice(0, HOME_LISTING_COUNT),
      ),
    }
  },
)
