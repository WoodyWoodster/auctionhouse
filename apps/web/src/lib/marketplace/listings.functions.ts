import { createServerFn } from '@tanstack/react-start'
import { API_PATH } from './api-paths'
import { absoluteUrl, findPublic, getPublic } from './api.server'
import { readListingBody, readListingsBody } from './read'
import type { Listing, ListingPage } from './types'

export const getActiveListings = createServerFn({ method: 'GET' }).handler(
  (): Promise<Listing[]> => getPublic(API_PATH.listings, readListingsBody),
)

export const getListingPage = createServerFn({ method: 'GET' })
  .validator((id: string) => id)
  .handler(async ({ data }): Promise<ListingPage | null> => {
    const listing = await findPublic(API_PATH.listing(data), readListingBody)
    if (listing === null) {
      return null
    }
    const [cover] = listing.images
    return {
      listing,
      shareImageUrl: cover === undefined ? null : absoluteUrl(cover.url),
    }
  })
