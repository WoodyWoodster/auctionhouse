import { createFileRoute, notFound } from '@tanstack/react-router'
import { BrowseView } from '#/components/browse/BrowseView'
import { CatalogueBreadcrumb } from '#/components/catalogue/CatalogueBreadcrumb'
import { SubcategoryLinks } from '#/components/catalogue/SubcategoryLinks'
import { CONTAINER_CLASS } from '#/lib/layout'
import {
  type BrowseFilters,
  normalizeBrowseSearch,
  readBrowseFilters,
  toBrowseSearch,
} from '@auctionhouse/api-client'
import { getCategoryPage } from '#/lib/marketplace/browse.functions'
import { pageTitle } from '#/lib/site'
import { cn } from '#/lib/utils'

const FALLBACK_TITLE = 'Browse'

export const Route = createFileRoute('/c/$')({
  validateSearch: normalizeBrowseSearch,
  loaderDeps: ({ search }) => ({ search }),
  loader: async ({ params, deps }) => {
    const page = await getCategoryPage({
      data: { path: params._splat ?? '', search: deps.search },
    })
    if (page === null) {
      throw notFound()
    }
    return page
  },
  head: ({ loaderData }) => ({
    meta:
      loaderData === undefined
        ? [{ title: pageTitle(FALLBACK_TITLE) }]
        : [
            {
              title: pageTitle(
                loaderData.category === null
                  ? loaderData.vertical.name
                  : `${loaderData.category.name}, ${loaderData.vertical.name}`,
              ),
            },
            { name: 'description', content: loaderData.vertical.description },
          ],
  }),
  component: CategoryPage,
})

function CategoryPage() {
  const { vertical, category, trail, subcategories, grades, filterGroups, page } =
    Route.useLoaderData()
  const filters = readBrowseFilters(Route.useSearch())
  const navigate = Route.useNavigate()
  const name = category?.name ?? vertical.name

  function apply(next: BrowseFilters) {
    void navigate({ search: toBrowseSearch(next), resetScroll: false })
  }

  return (
    <main className={cn(CONTAINER_CLASS, 'flex-1 py-5 sm:py-10')}>
      <CatalogueBreadcrumb vertical={vertical} trail={trail} endsOnCurrentPage />
      <header className="mt-4 mb-6 flex flex-col gap-5 sm:mb-10">
        <div>
          <h1 className="font-display text-3xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl">
            {name}
          </h1>
          {category === null ? (
            <p className="mt-3 max-w-prose text-muted-foreground sm:text-lg">
              {vertical.description}
            </p>
          ) : null}
        </div>
        <SubcategoryLinks parentName={name} categories={subcategories} />
      </header>
      <BrowseView
        filters={filters}
        onApply={apply}
        page={page}
        searchLabel={`Search in ${name}`}
        scopeName={name}
        grades={grades}
        groups={filterGroups}
      />
    </main>
  )
}
