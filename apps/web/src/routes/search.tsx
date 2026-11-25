import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { BrowseView } from '#/components/browse/BrowseView'
import { Button } from '#/components/ui/button'
import { CONTAINER_CLASS } from '#/lib/layout'
import {
  type BrowseFilters,
  normalizeBrowseSearch,
  queryOnly,
  readBrowseFilters,
  toBrowseSearch,
} from '@auctionhouse/api-client'
import { getSearchPage } from '#/lib/marketplace/browse.functions'
import { pageTitle, ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'

const NO_GRADES = [] as const
const NO_GROUPS = [] as const
const ROBOTS_NO_INDEX = 'noindex, follow'

export const Route = createFileRoute('/search')({
  validateSearch: normalizeBrowseSearch,
  loaderDeps: ({ search }) => ({ search }),
  loader: async ({ deps }) => {
    const page = await getSearchPage({ data: deps.search })
    if (page === null) {
      throw notFound()
    }
    return page
  },
  head: () => ({
    meta: [
      { title: pageTitle('Search') },
      { name: 'robots', content: ROBOTS_NO_INDEX },
    ],
  }),
  component: SearchPage,
})

function SearchPage() {
  const { verticals, page } = Route.useLoaderData()
  const filters = readBrowseFilters(Route.useSearch())
  const navigate = Route.useNavigate()

  function apply(next: BrowseFilters) {
    void navigate({ search: toBrowseSearch(next), resetScroll: false })
  }

  return (
    <main className={cn(CONTAINER_CLASS, 'flex-1 py-6 sm:py-10')}>
      <header className="mb-8 flex flex-col gap-5">
        <h1 className="font-display text-3xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl">
          {filters.query === ''
            ? 'All listings'
            : `Results for "${filters.query}"`}
        </h1>
        {verticals.length === 0 ? null : (
          <nav aria-label="Search within one part of the marketplace">
            <ul className="flex flex-wrap items-center gap-2">
              {verticals.map((vertical) => (
                <li key={vertical.id}>
                  <Button asChild variant="outline" size="lg" className="h-11 rounded-full px-5">
                    <Link
                      to={ROUTES.category}
                      params={{ _splat: vertical.id }}
                      search={queryOnly(filters.query)}
                    >
                      Only {vertical.name}
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>
      <BrowseView
        filters={filters}
        onApply={apply}
        page={page}
        searchLabel="Search all listings"
        scopeName={null}
        grades={NO_GRADES}
        groups={NO_GROUPS}
      />
    </main>
  )
}
