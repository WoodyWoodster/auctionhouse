import { Button } from '#/components/ui/button'
import { CART_CURRENCY } from '#/lib/marketplace/cart'
import type { CartCheckout } from '#/lib/marketplace/use-cart-checkout'
import { formatMoney } from '@auctionhouse/api-client'

interface CheckoutButtonProps {
  checkout: CartCheckout
  totalMinorUnits: number | null
  disabled?: boolean
  describedBy?: string
  className?: string
}

export function CheckoutButton({
  checkout,
  totalMinorUnits,
  disabled = false,
  describedBy,
  className,
}: CheckoutButtonProps) {
  return (
    <Button
      variant="brand"
      size="lg"
      onClick={checkout.run}
      disabled={disabled || checkout.isRunning}
      aria-busy={checkout.isRunning}
      aria-describedby={describedBy}
      className={className}
    >
      {checkout.isRunning ? (
        'Opening secure checkout…'
      ) : totalMinorUnits === null ? (
        'Check out'
      ) : (
        <>
          Check out
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {formatMoney(totalMinorUnits, CART_CURRENCY)}
          </span>
        </>
      )}
    </Button>
  )
}
