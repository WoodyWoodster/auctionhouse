import { createFileRoute, notFound } from '@tanstack/react-router'
import { ShopHeader } from '#/components/shop/ShopHeader'
import { ShopListings } from '#/components/shop/ShopListings'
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
    <main
      className={cn(
        CONTAINER_CLASS,
        'flex flex-1 flex-col gap-6 pt-6 pb-12 sm:gap-8 sm:pt-8 sm:pb-16',
      )}
    >
      <ShopHeader shop={shop} />
      <ShopListings
        shopName={shop.displayName}
        filters={filters}
        page={page}
        onApply={apply}
      />
      <ShopReviews summary={shop.reviews} reviews={reviews} />
    </main>
  )
}
