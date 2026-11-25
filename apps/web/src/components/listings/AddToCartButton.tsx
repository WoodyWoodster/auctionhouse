import { Link, useRouter } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { Button } from '#/components/ui/button'
import { signInSearch } from '#/lib/auth/redirect'
import { addToCart, describeAddToCartFailure } from '#/lib/marketplace/cart'
import { useApiAction } from '#/lib/marketplace/use-api-action'
import { ROUTES } from '#/lib/site'

const CART_LINK_CLASS =
  'rounded-sm font-medium text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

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
  const router = useRouter()
  const [wasJustAdded, setWasJustAdded] = useState(false)
  const cartLinkRef = useRef<HTMLAnchorElement>(null)
  const adding = useApiAction({
    request: () => addToCart(listingId),
    describeFailure: describeAddToCartFailure,
    onSuccess: async () => {
      await router.invalidate()
      setWasJustAdded(true)
    },
  })

  useEffect(() => {
    if (wasJustAdded && isInCart) {
      cartLinkRef.current?.focus()
    }
  }, [wasJustAdded, isInCart])

  async function add() {
    if (!isSignedIn) {
      await router.navigate({
        to: ROUTES.signIn,
        search: signInSearch(router.state.location.href),
      })
      return
    }
    await adding.run()
  }

  return (
    <div className="flex flex-col gap-3">
      {isInCart ? (
        <p className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg border px-4 py-2">
          <span className="font-medium">In your cart</span>
          <Link ref={cartLinkRef} to={ROUTES.cart} className={CART_LINK_CLASS}>
            View cart
          </Link>
        </p>
      ) : (
        <Button
          variant="outline"
          size="lg"
          onClick={add}
          disabled={adding.isRunning}
          aria-busy={adding.isRunning}
          className="h-12 w-full text-base"
        >
          {adding.isRunning ? 'Adding…' : 'Add to cart'}
        </Button>
      )}
      <p role="status" className="sr-only">
        {wasJustAdded && isInCart ? 'Added to your cart.' : null}
      </p>
      <FormAlert message={adding.error} />
    </div>
  )
}
