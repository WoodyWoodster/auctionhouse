import { API_PATH } from './api-paths'
import { getPublic } from './api.server'
import { readCatalogueBody } from './read'
import type { Catalogue } from './types'

export function loadCatalogue(): Promise<Catalogue> {
  return getPublic(API_PATH.catalogue, readCatalogueBody)
}
