import { Link } from '@tanstack/react-router'
import { Callout } from '#/components/common/Callout'
import { FormAlert } from '#/components/forms/FormAlert'
import { StaleNotice } from '#/components/site/StaleNotice'
import {
  CONTAINER_CLASS,
  PAGE_TITLE_CLASS,
  PANEL_CLASS,
  TEXT_LINK_CLASS,
} from '#/lib/layout'
import { useCartCheckout } from '#/lib/marketplace/use-cart-checkout'
import { useCartRemoval } from '#/lib/marketplace/use-cart-removal'
import { useNotKeptNotice } from '#/lib/marketplace/use-not-kept-notice'
import type { Cart } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { useShell } from '#/lib/use-shell'
import { cn } from '#/lib/utils'
import { CartEmptyState } from './CartEmptyState'
import { CartSellerGroup } from './CartSellerGroup'
import { CartSummary } from './CartSummary'
import { StickyCheckoutBar } from './StickyCheckoutBar'
import { itemCountLabel, sellerCountLabel } from './count-label'

const NOTICE_ROLE = 'status'

interface CartViewProps {
  cart: Cart
  isStale: boolean
  linkNotice: string | null
}

export function CartView({ cart, isStale, linkNotice }: CartViewProps) {
  const isSignedIn = useShell().user !== null
  const removal = useCartRemoval(cart)
  const checkout = useCartCheckout(isSignedIn)
  const notKeptNotice = useNotKeptNotice()
  const isEmpty = cart.itemCount === 0
  const hasCheckoutBar = cart.purchasableCount > 0

  return (
    <main
      className={cn(
        CONTAINER_CLASS,
        'flex-1 pt-6 sm:pt-10',
        hasCheckoutBar ? 'pb-0 md:pb-16' : 'pb-10 sm:pb-16',
      )}
    >
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1
          ref={removal.headingRef}
          tabIndex={-1}
          className={cn(PAGE_TITLE_CLASS, 'rounded-sm')}
        >
          Cart
        </h1>
        {isEmpty ? null : (
          <p className="text-muted-foreground tabular-nums">
            {itemCountLabel(cart.itemCount)} from{' '}
            {sellerCountLabel(cart.groups.length)}
          </p>
        )}
      </div>
      <p
        role="status"
        className={
          removal.notice === null
            ? 'sr-only'
            : 'mt-3 type-ui text-muted-foreground'
        }
      >
        {removal.notice}
      </p>
      <StaleNotice isStale={isStale} />
      {notKeptNotice === null ? null : (
        <Callout role={NOTICE_ROLE} className="mt-4 max-w-2xl">
          {notKeptNotice}
        </Callout>
      )}
      {linkNotice === null ? null : (
        <div className="mt-4">
          <FormAlert message={linkNotice} />
        </div>
      )}
      {isEmpty ? (
        <CartEmptyState isSignedIn={isSignedIn} />
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-x-12">
          <div className="flex flex-col items-start gap-4">
            <div className={cn(PANEL_CLASS, 'w-full divide-y overflow-hidden')}>
              {cart.groups.map((group) => (
                <CartSellerGroup
                  key={group.sellerId}
                  group={group}
                  focusRequestFor={removal.focusRequestFor}
                  onRemoved={removal.onRemoved}
                />
              ))}
            </div>
            <Link
              to={ROUTES.home}
              className={cn(TEXT_LINK_CLASS, 'inline-flex min-h-11 items-center type-ui')}
            >
              Continue shopping
            </Link>
          </div>
          <CartSummary
            cart={cart}
            checkout={checkout}
            isSignedIn={isSignedIn}
          />
        </div>
      )}
      <StickyCheckoutBar cart={cart} checkout={checkout} />
    </main>
  )
}
