import { Link } from '@tanstack/react-router'
import { FormAlert } from '#/components/forms/FormAlert'
import { PriceTag } from '#/components/marketplace/PriceTag'
import { ShippingCost } from '#/components/marketplace/ShippingCost'
import { Button } from '#/components/ui/button'
import type { Listing } from '@auctionhouse/api-client'
import { useAddToCart } from '#/lib/marketplace/use-add-to-cart'
import { ROUTES } from '#/lib/site'

interface StickyBuyBarProps {
  listing: Listing
  isSignedIn: boolean
  isInCart: boolean
}

export function StickyBuyBar({ listing, isSignedIn, isInCart }: StickyBuyBarProps) {
  const cart = useAddToCart({ listingId: listing.id, isSignedIn, isInCart })

  return (
    <aside
      aria-label="Add this item to your cart"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-raised backdrop-blur md:hidden"
    >
      <FormAlert message={cart.error} />
      <div className="flex items-center justify-between gap-4">
        <p className="flex min-w-0 flex-col gap-1">
          <PriceTag
            minorUnits={listing.priceMinorUnits}
            currency={listing.currency}
            size="medium"
          />
          <span className="truncate text-sm text-muted-foreground">
            <ShippingCost
              minorUnits={listing.shippingMinorUnits}
              currency={listing.currency}
              prefixed
            />
          </span>
        </p>
        {isInCart ? (
          <Button asChild size="lg" className="h-12 shrink-0 px-6 text-base">
            <Link ref={cart.cartLinkRef} to={ROUTES.cart}>
              View cart
            </Link>
          </Button>
        ) : (
          <Button
            size="lg"
            onClick={cart.add}
            disabled={cart.isAdding}
            aria-busy={cart.isAdding}
            className="h-12 shrink-0 px-6 text-base"
          >
            {cart.isAdding ? 'Adding…' : 'Add to cart'}
          </Button>
        )}
      </div>
      <p role="status" className="sr-only">
        {cart.announcement}
      </p>
    </aside>
  )
}
