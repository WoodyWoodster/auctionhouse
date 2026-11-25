import { useRouter } from '@tanstack/react-router'
import { LockKeyholeIcon } from 'lucide-react'
import { FormAlert } from '#/components/forms/FormAlert'
import { AmountList } from '#/components/marketplace/AmountList'
import { BuyerReassurance } from '#/components/marketplace/BuyerReassurance'
import { Button } from '#/components/ui/button'
import {
  CART_CURRENCY,
  checkOutCart,
  describeCartCheckoutFailure,
} from '#/lib/marketplace/cart'
import type { Cart } from '@auctionhouse/api-client'
import { useApiAction } from '#/lib/marketplace/use-api-action'

const HEADING_ID = 'cart-summary-heading'
const EXPLANATION_ID = 'cart-summary-explanation'

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0)
}

function describeContents(itemCount: number, sellerCount: number): string {
  const items = itemCount === 1 ? '1 item' : `${itemCount} items`
  const sellers = sellerCount === 1 ? '1 seller' : `${sellerCount} sellers`
  return `${items} from ${sellers}, one payment.`
}

export function CartSummary({ cart }: { cart: Cart }) {
  const router = useRouter()
  const checkout = useApiAction({
    request: checkOutCart,
    describeFailure: describeCartCheckoutFailure,
    onSuccess: (url) => window.location.assign(url),
    onFailure: () => router.invalidate(),
    leavesPage: true,
  })
  const hasBuyableItems = cart.purchasableCount > 0

  return (
    <aside
      aria-labelledby={HEADING_ID}
      className="flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-card sm:p-6 lg:sticky lg:top-6"
    >
      <div>
        <h2
          id={HEADING_ID}
          className="font-display text-xl font-bold tracking-tight"
        >
          Order summary
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {describeContents(cart.itemCount, cart.groups.length)}
        </p>
      </div>
      <AmountList
        currency={CART_CURRENCY}
        className="max-w-none"
        rows={[
          {
            label: 'Items',
            minorUnits: sum(cart.groups.map((group) => group.itemsMinorUnits)),
          },
          {
            label: 'Shipping',
            minorUnits: sum(
              cart.groups.map((group) => group.shippingMinorUnits),
            ),
          },
          { label: 'Total', minorUnits: cart.totalMinorUnits, isTotal: true },
        ]}
      />
      <div className="flex flex-col gap-3">
        <Button
          size="lg"
          onClick={checkout.run}
          disabled={!hasBuyableItems || checkout.isRunning}
          aria-busy={checkout.isRunning}
          aria-describedby={EXPLANATION_ID}
          className="h-13 w-full text-base"
        >
          <LockKeyholeIcon aria-hidden="true" />
          {checkout.isRunning ? 'Starting payment…' : 'Pay for everything'}
        </Button>
        <FormAlert message={checkout.error} />
        <p id={EXPLANATION_ID} className="text-sm text-muted-foreground">
          {hasBuyableItems
            ? 'You pay once, on a page hosted by Stripe, and each seller ships their items separately.'
            : 'Nothing in your cart can be bought right now, so there is nothing to pay for. Remove the unavailable items or add something else.'}
        </p>
      </div>
      <BuyerReassurance className="border-t pt-5" />
    </aside>
  )
}
