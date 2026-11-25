import { createServerFn } from '@tanstack/react-start'
import { API_PATH } from './api-paths'
import { findPublic, getPublic } from './api.server'
import { readListingBody, readListingsBody } from './read'
import type { Listing } from './types'

export const getActiveListings = createServerFn({ method: 'GET' }).handler(
  (): Promise<Listing[]> => getPublic(API_PATH.listings, readListingsBody),
)

export const getListing = createServerFn({ method: 'GET' })
  .validator((id: string) => id)
  .handler(
    ({ data }): Promise<Listing | null> =>
      findPublic(API_PATH.listing(data), readListingBody),
  )
