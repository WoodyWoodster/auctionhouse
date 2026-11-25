import { API_PATH } from '@auctionhouse/api-client'
import { getPublic } from './api.server'
import { readCatalogueBody } from '@auctionhouse/api-client'
import type { Catalogue } from '@auctionhouse/api-client'

export function loadCatalogue(): Promise<Catalogue> {
  return getPublic(API_PATH.catalogue, readCatalogueBody)
}
