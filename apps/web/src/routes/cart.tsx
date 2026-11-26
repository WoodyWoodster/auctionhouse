import { createFileRoute } from '@tanstack/react-router'
import { CartView } from '#/components/cart/CartView'
import { ErrorPage } from '#/components/site/PageMessage'
import {
  describeCartLinkFailures,
  readCartNoticeSearch,
} from '#/lib/marketplace/cart-link'
import { getCart } from '#/lib/marketplace/cart.functions'
import { keepOnFailedRefresh, useLastLoaded } from '#/lib/refresh'
import { ROUTES, pageTitle } from '#/lib/site'

export const Route = createFileRoute('/cart')({
  validateSearch: readCartNoticeSearch,
  head: () => ({ meta: [{ title: pageTitle('Cart') }] }),
  loader: ({ cause }) => keepOnFailedRefresh(cause, () => getCart()),
  component: CartPage,
})

function CartPage() {
  const loaded = Route.useLoaderData()
  const cart = useLastLoaded(loaded, ROUTES.cart)
  const linkNotice = describeCartLinkFailures(
    Route.useSearch().not_added ?? [],
  )

  if (cart.value === null) {
    return <ErrorPage />
  }

  return (
    <CartView
      cart={cart.value}
      isStale={cart.isStale}
      linkNotice={linkNotice}
    />
  )
}
