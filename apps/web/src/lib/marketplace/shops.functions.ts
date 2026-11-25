import { createServerFn } from '@tanstack/react-start'
import { API_PATH } from './api-paths'
import { findPublic } from './api.server'
import { type BrowseSearch, readBrowseFilters } from './browse'
import { loadBrowse, toBrowsePage } from './browse.server'
import { loadCatalogue } from './catalogue.server'
import { readShopBody, readShopReviewsBody } from './read'
import type { ShopPage, ShopReview } from './types'

interface ShopPageInput {
  id: string
  search: BrowseSearch
}

async function loadShopReviews(shopId: string): Promise<ShopReview[]> {
  try {
    const reviews = await findPublic(
      API_PATH.shopReviews(shopId),
      readShopReviewsBody,
    )
    return reviews ?? []
  } catch {
    return []
  }
}

export const getShopPage = createServerFn({ method: 'GET' })
  .validator((input: ShopPageInput) => ({
    id: String(input.id),
    filters: readBrowseFilters({ ...input.search }),
  }))
  .handler(async ({ data }): Promise<ShopPage | null> => {
    const [shop, reviews, catalogue, result] = await Promise.all([
      findPublic(API_PATH.shop(data.id), readShopBody),
      loadShopReviews(data.id),
      loadCatalogue(),
      loadBrowse(
        { sellerId: data.id },
        { ...data.filters, grades: [], attributes: {} },
      ),
    ])
    if (shop === null || result === null) {
      return null
    }
    return { shop, reviews, page: toBrowsePage(catalogue, result) }
  })
