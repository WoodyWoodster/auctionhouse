import { Link } from '@tanstack/react-router'
import { CheckIcon } from 'lucide-react'
import { FormAlert } from '#/components/forms/FormAlert'
import { Button } from '#/components/ui/button'
import { useAddToCart } from '#/lib/marketplace/use-add-to-cart'
import { ROUTES } from '#/lib/site'

const CART_LINK_CLASS =
  'inline-flex min-h-11 items-center rounded-sm font-semibold text-primary underline underline-offset-4'

interface AddToCartButtonProps {
  listingId: string
  isSignedIn: boolean
  isInCart: boolean
}

export function AddToCartButton({
  listingId,
  isSignedIn,
  isInCart,
}: AddToCartButtonProps) {
  const cart = useAddToCart({ listingId, isSignedIn, isInCart })

  return (
    <div className="flex flex-col gap-3">
      {isInCart ? (
        <p className="flex min-h-13 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg border border-primary/30 bg-primary-soft px-4 py-1">
          <span className="inline-flex items-center gap-2 font-semibold">
            <CheckIcon aria-hidden="true" className="size-5 text-primary" />
            In your cart
          </span>
          <Link ref={cart.cartLinkRef} to={ROUTES.cart} className={CART_LINK_CLASS}>
            View cart
          </Link>
        </p>
      ) : (
        <Button
          size="lg"
          onClick={cart.add}
          disabled={cart.isAdding}
          aria-busy={cart.isAdding}
          className="h-13 w-full text-base"
        >
          {cart.isAdding ? 'Adding…' : 'Add to cart'}
        </Button>
      )}
      <p role="status" className="sr-only">
        {cart.announcement}
      </p>
      <FormAlert message={cart.error} />
    </div>
  )
}
