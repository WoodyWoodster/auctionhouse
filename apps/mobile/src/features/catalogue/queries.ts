import { API_PATH, readCatalogueBody } from '@auctionhouse/api-client'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api/client'
import { unwrap } from '@/lib/api/http'
import { QUERY_KEY } from '@/lib/query/keys'

const CATALOGUE_STALE_MS = 10 * 60_000

export function useCatalogue() {
  return useQuery({
    queryKey: QUERY_KEY.catalogue,
    queryFn: async () =>
      unwrap(await api.get(API_PATH.catalogue, readCatalogueBody)),
    staleTime: CATALOGUE_STALE_MS,
  })
}
