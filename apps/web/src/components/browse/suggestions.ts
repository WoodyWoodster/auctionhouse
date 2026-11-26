import {
  type GradedListing,
  LISTING_SORT,
  NO_FILTERS,
  toBrowseSearch,
} from '@auctionhouse/api-client'
import { getSearchPage } from '#/lib/marketplace/browse.functions'

const SUGGESTION_COUNT = 12

export async function loadSuggestions(total: number): Promise<GradedListing[]> {
  if (total > 0) {
    return []
  }
  try {
    const newest = await getSearchPage({
      data: toBrowseSearch({ ...NO_FILTERS, sort: LISTING_SORT.newest }),
    })
    return newest?.page.listings.slice(0, SUGGESTION_COUNT) ?? []
  } catch {
    return []
  }
}
