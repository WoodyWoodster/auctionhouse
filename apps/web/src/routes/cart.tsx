import { createFileRoute } from '@tanstack/react-router'
import { CartEmptyState } from '#/components/cart/CartEmptyState'
import { CartSellerGroup } from '#/components/cart/CartSellerGroup'
import { CartSummary } from '#/components/cart/CartSummary'
import { StickyPayBar } from '#/components/cart/StickyPayBar'
import { FormAlert } from '#/components/forms/FormAlert'
import { requireSignedIn } from '#/lib/auth/redirect'
import { CONTAINER_CLASS } from '#/lib/layout'
import {
  describeCartLinkFailures,
  readCartNoticeSearch,
} from '#/lib/marketplace/cart-link'
import { getCart } from '#/lib/marketplace/cart.functions'
import { useCartCheckout } from '#/lib/marketplace/use-cart-checkout'
import { useCartRemoval } from '#/lib/marketplace/use-cart-removal'
import { pageTitle } from '#/lib/site'
import { cn } from '#/lib/utils'

export const Route = createFileRoute('/cart')({
  validateSearch: readCartNoticeSearch,
  head: () => ({ meta: [{ title: pageTitle('Cart') }] }),
  loader: async ({ location }) =>
    requireSignedIn(await getCart(), location.href),
  component: CartPage,
})

function CartPage() {
  const cart = Route.useLoaderData()
  const removal = useCartRemoval(cart)
  const checkout = useCartCheckout()
  const hasPayBar = cart.purchasableCount > 0
  const linkNotice = describeCartLinkFailures(
    Route.useSearch().not_added ?? [],
  )

  return (
    <main
      className={cn(
        CONTAINER_CLASS,
        'flex-1 pt-6 sm:pt-12',
        hasPayBar ? 'pb-0 md:pb-12' : 'pb-6 sm:pb-12',
      )}
    >
      <h1
        ref={removal.headingRef}
        tabIndex={-1}
        className="rounded-sm font-display text-3xl font-bold tracking-tight sm:text-4xl"
      >
        Your cart
      </h1>
      <p role="status" className="mt-1 min-h-6 text-muted-foreground">
        {removal.notice}
      </p>
      <FormAlert message={linkNotice} />
      {cart.itemCount === 0 ? (
        <CartEmptyState />
      ) : (
        <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-x-12">
          <div className="flex flex-col gap-5">
            {cart.groups.map((group) => (
              <CartSellerGroup
                key={group.sellerId}
                group={group}
                focusRequestFor={removal.focusRequestFor}
                onRemoved={removal.onRemoved}
              />
            ))}
          </div>
          <CartSummary cart={cart} checkout={checkout} />
        </div>
      )}
      <StickyPayBar cart={cart} checkout={checkout} />
    </main>
  )
}
