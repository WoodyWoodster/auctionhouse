import { createFileRoute, redirect } from '@tanstack/react-router'
import { readCartLinkSearch } from '#/lib/marketplace/cart-link'
import { addCartLinkListings } from '#/lib/marketplace/cart.functions'
import { ROUTES } from '#/lib/site'

export const Route = createFileRoute('/cart_/add')({
  validateSearch: readCartLinkSearch,
  loaderDeps: ({ search }) => ({ listing: search.listing }),
  preload: false,
  loader: async ({ deps }) => {
    const failures = await addCartLinkListings({
      data: { listing: deps.listing },
    })
    throw redirect({
      to: ROUTES.cart,
      search: failures.length === 0 ? {} : { not_added: failures },
      replace: true,
      reloadDocument: true,
    })
  },
})
