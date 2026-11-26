import { LockKeyholeIcon, PackageIcon } from 'lucide-react'
import { FormAlert } from '#/components/forms/FormAlert'
import { AmountList } from '#/components/marketplace/AmountList'
import { BuyerReassurance } from '#/components/marketplace/BuyerReassurance'
import { Panel } from '#/components/common/Panel'
import { CART_CURRENCY } from '#/lib/marketplace/cart'
import type { CartCheckout } from '#/lib/marketplace/use-cart-checkout'
import type { Cart } from '@auctionhouse/api-client'
import { SECTION_TITLE_CLASS } from '#/lib/layout'
import { CheckoutButton } from './CheckoutButton'
import { GuestCheckoutNote } from './GuestCheckoutNote'
import {
  itemCountLabel,
  packageCountLabel,
  sellerCountLabel,
} from './count-label'

const HEADING_ID = 'cart-summary-heading'
const EXPLANATION_ID = 'cart-summary-explanation'

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0)
}

function fulfilmentNote(sellerCount: number): string {
  return sellerCount > 1
    ? `One payment for ${sellerCountLabel(sellerCount)}. Each seller ships their own package.`
    : 'One payment. The seller ships your order.'
}

interface CartSummaryProps {
  cart: Cart
  checkout: CartCheckout
  isSignedIn: boolean
}

export function CartSummary({ cart, checkout, isSignedIn }: CartSummaryProps) {
  const hasBuyableItems = cart.purchasableCount > 0
  const unavailableCount = cart.itemCount - cart.purchasableCount
  const shippingSellerCount = cart.groups.filter((group) =>
    group.items.some((item) => item.purchasable),
  ).length

  return (
    <Panel
      as="aside"
      aria-labelledby={HEADING_ID}
      className="flex flex-col gap-5 lg:sticky lg:top-22"
    >
      <h2 id={HEADING_ID} className={SECTION_TITLE_CLASS}>
        Order summary
      </h2>
      <div className="flex flex-col gap-2">
        <AmountList
          currency={CART_CURRENCY}
          className="max-w-none"
          rows={[
            {
              label: `Items (${cart.purchasableCount})`,
              minorUnits: sum(
                cart.groups.map((group) => group.itemsMinorUnits),
              ),
            },
            {
              label: `Shipping (${packageCountLabel(shippingSellerCount)})`,
              minorUnits: sum(
                cart.groups.map((group) => group.shippingMinorUnits),
              ),
            },
            { label: 'Total', minorUnits: cart.totalMinorUnits, isTotal: true },
          ]}
        />
        {unavailableCount === 0 ? null : (
          <p className="type-small text-muted-foreground">
            {itemCountLabel(unavailableCount)} in your cart cannot be bought
            right now and {unavailableCount === 1 ? 'is' : 'are'} not in this
            total.
          </p>
        )}
      </div>
      <div className="flex flex-col gap-3 max-md:hidden">
        <CheckoutButton
          checkout={checkout}
          totalMinorUnits={hasBuyableItems ? cart.totalMinorUnits : null}
          disabled={!hasBuyableItems}
          describedBy={EXPLANATION_ID}
          className="w-full"
        />
        <FormAlert message={checkout.error} />
      </div>
      {isSignedIn || !hasBuyableItems ? null : <GuestCheckoutNote />}
      <p className="flex items-center gap-2 type-small text-muted-foreground md:justify-center">
        <LockKeyholeIcon aria-hidden="true" className="size-4 shrink-0" />
        Safe, encrypted checkout
      </p>
      <div className="flex flex-col gap-3 border-t pt-5">
        <BuyerReassurance />
        <p id={EXPLANATION_ID} className="flex items-start gap-2 text-sm">
          <PackageIcon
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
          />
          <span className="text-muted-foreground">
            {hasBuyableItems
              ? fulfilmentNote(shippingSellerCount)
              : 'Nothing in your cart can be bought right now. Remove the unavailable items or add something else.'}
          </span>
        </p>
      </div>
    </Panel>
  )
}
