import { useRouter } from '@tanstack/react-router'
import { FormAlert } from '#/components/forms/FormAlert'
import { AmountList } from '#/components/marketplace/AmountList'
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
      className="flex flex-col gap-5 rounded-lg border bg-card p-5"
    >
      <h2 id={HEADING_ID} className="font-display text-xl font-bold">
        Order summary
      </h2>
      <AmountList
        currency={CART_CURRENCY}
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
          className="h-12 w-full text-base"
        >
          {checkout.isRunning ? 'Starting payment…' : 'Pay for everything'}
        </Button>
        <FormAlert message={checkout.error} />
        <p id={EXPLANATION_ID} className="text-sm text-muted-foreground">
          {hasBuyableItems
            ? 'You pay once, on a page hosted by Stripe, and each seller ships their items separately.'
            : 'Nothing in your cart can be bought right now, so there is nothing to pay for. Remove the unavailable items or add something else.'}
        </p>
      </div>
    </aside>
  )
}
