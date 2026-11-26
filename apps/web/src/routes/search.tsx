import { createFileRoute, notFound } from '@tanstack/react-router'
import { BrowseView } from '#/components/browse/BrowseView'
import { departmentOptions, NO_FACETS } from '#/components/browse/facets'
import { loadSuggestions } from '#/components/browse/suggestions'
import { CONTAINER_CLASS } from '#/lib/layout'
import {
  type BrowseFilters,
  countNarrowingFilters,
  normalizeBrowseSearch,
  readBrowseFilters,
  toBrowseSearch,
} from '@auctionhouse/api-client'
import { getSearchPage } from '#/lib/marketplace/browse.functions'
import { pageTitle } from '#/lib/site'
import { cn } from '#/lib/utils'

const ROBOTS_NO_INDEX = 'noindex, follow'
const TITLE = { all: 'All listings', fallback: 'Search' } as const

function resultsTitle(filters: BrowseFilters, total: number): string {
  if (filters.query === '') {
    return TITLE.all
  }
  return total === 0 && countNarrowingFilters(filters) === 0
    ? `No results for "${filters.query}"`
    : `Results for "${filters.query}"`
}

export const Route = createFileRoute('/search')({
  validateSearch: normalizeBrowseSearch,
  loaderDeps: ({ search }) => ({ search }),
  loader: async ({ deps }) => {
    const found = await getSearchPage({ data: deps.search })
    if (found === null) {
      throw notFound()
    }
    const hasCriteria = Object.keys(deps.search).length > 0
    return {
      ...found,
      suggestions: hasCriteria ? await loadSuggestions(found.page.total) : [],
    }
  },
  head: () => ({
    meta: [
      { title: pageTitle(TITLE.fallback) },
      { name: 'robots', content: ROBOTS_NO_INDEX },
    ],
  }),
  component: SearchPage,
})

function SearchPage() {
  const { verticals, page, suggestions } = Route.useLoaderData()
  const filters = readBrowseFilters(Route.useSearch())
  const navigate = Route.useNavigate()

  function apply(next: BrowseFilters) {
    void navigate({ search: toBrowseSearch(next), resetScroll: false })
  }

  return (
    <main className={cn(CONTAINER_CLASS, 'flex-1 pt-4 pb-12 sm:pt-6 sm:pb-16')}>
      <BrowseView
        title={resultsTitle(filters, page.total)}
        filters={filters}
        onApply={apply}
        page={page}
        facets={{
          ...NO_FACETS,
          departments: departmentOptions(verticals, page),
        }}
        searchLabel={null}
        scopeName={null}
        departments={verticals}
        suggestions={suggestions}
      />
    </main>
  )
}
