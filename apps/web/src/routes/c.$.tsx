import { createFileRoute, notFound } from '@tanstack/react-router'
import { BrowseView } from '#/components/browse/BrowseView'
import { usefulGrades, usefulGroups } from '#/components/browse/facets'
import { loadSuggestions } from '#/components/browse/suggestions'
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
import { useShell } from '#/lib/use-shell'
import { cn } from '#/lib/utils'

const FALLBACK_TITLE = 'Browse'
const NO_DEPARTMENT_FACET = [] as const

export const Route = createFileRoute('/c/$')({
  validateSearch: normalizeBrowseSearch,
  loaderDeps: ({ search }) => ({ search }),
  loader: async ({ params, deps }) => {
    const found = await getCategoryPage({
      data: { path: params._splat ?? '', search: deps.search },
    })
    if (found === null) {
      throw notFound()
    }
    return { ...found, suggestions: await loadSuggestions(found.page.total) }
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
  const {
    vertical,
    category,
    trail,
    subcategories,
    grades,
    filterGroups,
    page,
    suggestions,
  } = Route.useLoaderData()
  const filters = readBrowseFilters(Route.useSearch())
  const navigate = Route.useNavigate()
  const { verticals } = useShell()
  const name = category?.name ?? vertical.name

  function apply(next: BrowseFilters) {
    void navigate({ search: toBrowseSearch(next), resetScroll: false })
  }

  return (
    <main className={cn(CONTAINER_CLASS, 'flex-1 pt-4 pb-12 sm:pt-6 sm:pb-16')}>
      <BrowseView
        title={name}
        breadcrumb={
          <CatalogueBreadcrumb
            vertical={vertical}
            trail={trail}
            endsOnCurrentPage
          />
        }
        subnav={
          <SubcategoryLinks parentName={name} categories={subcategories} />
        }
        filters={filters}
        onApply={apply}
        page={page}
        facets={{
          departments: NO_DEPARTMENT_FACET,
          grades: usefulGrades(grades, filters.grades),
          groups: usefulGroups(filterGroups, filters.attributes),
        }}
        searchLabel={`Search in ${name}`}
        scopeName={name}
        departments={verticals.filter(
          (department) => department.id !== vertical.id,
        )}
        suggestions={suggestions}
      />
    </main>
  )
}
