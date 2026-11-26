import { Link } from '@tanstack/react-router'
import { CircleCheckIcon } from 'lucide-react'
import { FormAlert } from '#/components/forms/FormAlert'
import { Button } from '#/components/ui/button'
import { useAddToCart } from '#/lib/marketplace/use-add-to-cart'
import { ROUTES } from '#/lib/site'
import { AddToCartAction } from './AddToCartAction'

interface AddToCartButtonProps {
  listingId: string
  isInCart: boolean
}

export function AddToCartButton({
  listingId,
  isInCart,
}: AddToCartButtonProps) {
  const cart = useAddToCart({ listingId, isInCart })

  return (
    <div className="flex flex-col gap-3">
      {isInCart ? (
        <>
          <p className="flex items-center gap-2 type-ui font-medium">
            <CircleCheckIcon
              aria-hidden="true"
              className="size-4 shrink-0 text-success"
            />
            In your cart
          </p>
          <Button asChild variant="brand" size="lg" className="w-full">
            <Link ref={cart.cartLinkRef} to={ROUTES.cart}>
              View cart
            </Link>
          </Button>
        </>
      ) : (
        <AddToCartAction
          isAdding={cart.isAdding}
          onAdd={cart.add}
          className="w-full"
        />
      )}
      <p role="status" className="sr-only">
        {cart.announcement}
      </p>
      <FormAlert message={cart.error} />
    </div>
  )
}
