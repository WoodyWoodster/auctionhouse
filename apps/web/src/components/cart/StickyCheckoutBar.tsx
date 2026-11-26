import { FormAlert } from '#/components/forms/FormAlert'
import { PriceTag } from '#/components/marketplace/PriceTag'
import { CART_CURRENCY } from '#/lib/marketplace/cart'
import type { CartCheckout } from '#/lib/marketplace/use-cart-checkout'
import type { Cart } from '@auctionhouse/api-client'
import { CheckoutButton } from './CheckoutButton'
import { itemCountLabel } from './count-label'

interface StickyCheckoutBarProps {
  cart: Cart
  checkout: CartCheckout
}

export function StickyCheckoutBar({ cart, checkout }: StickyCheckoutBarProps) {
  if (cart.purchasableCount === 0) {
    return null
  }

  return (
    <aside
      aria-label="Check out"
      className="sticky bottom-0 z-40 -mx-4 mt-6 flex flex-col gap-2 bg-background px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-sticky-bottom sm:-mx-6 sm:px-6 md:hidden"
    >
      <FormAlert message={checkout.error} />
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-4">
        <p className="flex min-w-0 flex-col">
          <PriceTag
            minorUnits={cart.totalMinorUnits}
            currency={CART_CURRENCY}
            size="medium"
          />
          <span className="truncate type-small text-muted-foreground">
            Total for {itemCountLabel(cart.purchasableCount)}
          </span>
        </p>
        <CheckoutButton
          checkout={checkout}
          totalMinorUnits={null}
          className="w-full"
        />
      </div>
    </aside>
  )
}
