import { LockKeyholeIcon } from 'lucide-react'
import { FormAlert } from '#/components/forms/FormAlert'
import { PriceTag } from '#/components/marketplace/PriceTag'
import { Button } from '#/components/ui/button'
import { CART_CURRENCY } from '#/lib/marketplace/cart'
import type { CartCheckout } from '#/lib/marketplace/use-cart-checkout'
import type { Cart } from '@auctionhouse/api-client'

interface StickyPayBarProps {
  cart: Cart
  checkout: CartCheckout
}

function itemCountLabel(count: number): string {
  return count === 1 ? 'Total for 1 item' : `Total for ${count} items`
}

export function StickyPayBar({ cart, checkout }: StickyPayBarProps) {
  if (cart.purchasableCount === 0) {
    return null
  }

  return (
    <aside
      aria-label="Pay for your cart"
      className="sticky bottom-0 z-40 -mx-4 mt-6 flex flex-col gap-2 border-t bg-card/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-raised backdrop-blur sm:-mx-6 sm:px-6 md:hidden"
    >
      <FormAlert message={checkout.error} />
      <div className="flex items-center justify-between gap-4">
        <p className="flex min-w-0 flex-col gap-1">
          <span className="truncate text-sm text-muted-foreground">
            {itemCountLabel(cart.itemCount)}
          </span>
          <PriceTag
            minorUnits={cart.totalMinorUnits}
            currency={CART_CURRENCY}
            size="medium"
          />
        </p>
        <Button
          size="lg"
          onClick={checkout.run}
          disabled={checkout.isRunning}
          aria-busy={checkout.isRunning}
          className="h-12 shrink-0 px-5 text-base"
        >
          <LockKeyholeIcon aria-hidden="true" />
          {checkout.isRunning ? 'Starting payment…' : 'Pay for everything'}
        </Button>
      </div>
    </aside>
  )
}
