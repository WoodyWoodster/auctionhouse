import {
  API_PATH,
  type BrowseFilters,
  pageCount,
  readBrowseBody,
} from '@auctionhouse/api-client'
import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { api } from '@/lib/api/client'
import { unwrap } from '@/lib/api/http'
import { QUERY_KEY } from '@/lib/query/keys'
import { type BrowseScope, browseQuery } from './browse-query'

const FIRST_PAGE = 1

export function useBrowse(
  scope: BrowseScope,
  filters: BrowseFilters,
  isEnabled = true,
) {
  return useInfiniteQuery({
    queryKey: QUERY_KEY.browse(scope, filters),
    queryFn: async ({ pageParam }) =>
      unwrap(
        await api.get(
          API_PATH.browse(browseQuery(scope, filters, pageParam)),
          readBrowseBody,
        ),
      ),
    initialPageParam: FIRST_PAGE,
    getNextPageParam: (last) =>
      last.page < pageCount(last.total, last.pageSize)
        ? last.page + 1
        : undefined,
    placeholderData: keepPreviousData,
    enabled: isEnabled,
  })
}
