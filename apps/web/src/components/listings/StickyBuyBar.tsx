import { Link } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { PriceTag } from '#/components/marketplace/PriceTag'
import { Button } from '#/components/ui/button'
import { type Listing, formatMoney } from '@auctionhouse/api-client'
import { useAddToCart } from '#/lib/marketplace/use-add-to-cart'
import { ROUTES } from '#/lib/site'
import { AddToCartAction } from './AddToCartAction'

interface StickyBuyBarProps {
  listing: Listing
  isInCart: boolean
  isHidden: boolean
}

export function StickyBuyBar({
  listing,
  isInCart,
  isHidden,
}: StickyBuyBarProps) {
  const cart = useAddToCart({ listingId: listing.id, isInCart })
  const barRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (isHidden) {
      return
    }
    const root = document.documentElement
    const barHeight = `${barRef.current?.offsetHeight ?? 0}px`
    root.style.scrollPaddingBottom = barHeight
    document.body.style.paddingBottom = barHeight
    return () => {
      root.style.scrollPaddingBottom = ''
      document.body.style.paddingBottom = ''
    }
  }, [isHidden])

  return (
    <aside
      ref={barRef}
      aria-label="Add this item to your cart"
      hidden={isHidden}
      className="fixed inset-x-0 bottom-0 z-40 bg-background px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-sticky-bottom md:hidden"
    >
      {cart.error === null ? null : (
        <div className="pb-2">
          <FormAlert message={cart.error} />
        </div>
      )}
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-4">
        <p className="flex min-w-0 flex-col">
          <PriceTag
            minorUnits={listing.priceMinorUnits}
            currency={listing.currency}
            size="medium"
          />
          <span className="truncate type-small text-muted-foreground tabular-nums">
            {listing.shippingMinorUnits === 0
              ? 'Free shipping'
              : `${formatMoney(
                  listing.priceMinorUnits + listing.shippingMinorUnits,
                  listing.currency,
                )} total`}
          </span>
        </p>
        {isInCart ? (
          <Button asChild variant="brand" size="lg" className="w-full">
            <Link ref={cart.cartLinkRef} to={ROUTES.cart}>
              View cart
            </Link>
          </Button>
        ) : (
          <AddToCartAction
            isAdding={cart.isAdding}
            onAdd={cart.add}
            className="w-full"
          />
        )}
      </div>
      <p role="status" className="sr-only">
        {cart.announcement}
      </p>
    </aside>
  )
}
