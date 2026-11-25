import { createFileRoute, notFound } from '@tanstack/react-router'
import { BrowseResults } from '#/components/browse/BrowseResults'
import { ShopHeader } from '#/components/shop/ShopHeader'
import { ShopReviews } from '#/components/shop/ShopReviews'
import { CONTAINER_CLASS } from '#/lib/layout'
import {
  type BrowseFilters,
  normalizeBrowseSearch,
  readBrowseFilters,
  toBrowseSearch,
} from '@auctionhouse/api-client'
import { getShopPage } from '#/lib/marketplace/shops.functions'
import { pageTitle } from '#/lib/site'
import { cn } from '#/lib/utils'

const FALLBACK_TITLE = 'Shop'

export const Route = createFileRoute('/shop/$id')({
  validateSearch: normalizeBrowseSearch,
  loaderDeps: ({ search }) => ({ search }),
  loader: async ({ params, deps }) => {
    const page = await getShopPage({
      data: { id: params.id, search: deps.search },
    })
    if (page === null) {
      throw notFound()
    }
    return page
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: pageTitle(loaderData?.shop.displayName ?? FALLBACK_TITLE) },
    ],
  }),
  component: ShopPage,
})

function ShopPage() {
  const { shop, reviews, page } = Route.useLoaderData()
  const filters = readBrowseFilters(Route.useSearch())
  const navigate = Route.useNavigate()

  function apply(next: BrowseFilters) {
    void navigate({ search: toBrowseSearch(next), resetScroll: false })
  }

  return (
    <main className={cn(CONTAINER_CLASS, 'flex-1 py-8 sm:py-12')}>
      <ShopHeader shop={shop} />
      <div className="mt-10 border-t pt-8">
        <BrowseResults
          filters={filters}
          page={page}
          scopeName={null}
          onApply={apply}
          heading={`Listings from ${shop.displayName}`}
        />
      </div>
      <div className="mt-10 border-t pt-8">
        <ShopReviews summary={shop.reviews} reviews={reviews} />
      </div>
    </main>
  )
}
