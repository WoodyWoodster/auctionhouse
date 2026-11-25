import { createServerFn } from '@tanstack/react-start'
import { API_PATH } from './api-paths'
import { findPublic } from './api.server'
import { type BrowseSearch, readBrowseFilters } from './browse'
import { loadBrowse, toBrowsePage } from './browse.server'
import { loadCatalogue } from './catalogue.server'
import { readShopBody } from './read'
import type { ShopPage } from './types'

interface ShopPageInput {
  id: string
  search: BrowseSearch
}

export const getShopPage = createServerFn({ method: 'GET' })
  .validator((input: ShopPageInput) => ({
    id: String(input.id),
    filters: readBrowseFilters({ ...input.search }),
  }))
  .handler(async ({ data }): Promise<ShopPage | null> => {
    const [shop, catalogue, result] = await Promise.all([
      findPublic(API_PATH.shop(data.id), readShopBody),
      loadCatalogue(),
      loadBrowse(
        { sellerId: data.id },
        { ...data.filters, grades: [], attributes: {} },
      ),
    ])
    if (shop === null || result === null) {
      return null
    }
    return { shop, page: toBrowsePage(catalogue, result) }
  })
