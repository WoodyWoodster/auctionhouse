import { ListingStatus } from '@auctionhouse/domain'
import { Link, useRouter } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { ShippingCost } from '#/components/marketplace/ShippingCost'
import { StatusBadge } from '#/components/marketplace/StatusBadge'
import { Button } from '#/components/ui/button'
import {
  describeRemoveFromCartFailure,
  removeFromCart,
  unavailableLabel,
  unavailableNote,
} from '#/lib/marketplace/cart'
import type { CartItem } from '@auctionhouse/api-client'
import { useApiAction } from '#/lib/marketplace/use-api-action'
import { formatMoney } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import { CartItemPhoto } from './CartItemPhoto'

const TITLE_LINK_CLASS =
  'rounded-sm underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

interface CartItemRowProps {
  item: CartItem
  focusRequest: number | null
  onRemoved: (item: CartItem) => void
}

export function CartItemRow({
  item,
  focusRequest,
  onRemoved,
}: CartItemRowProps) {
  const { listing } = item
  const router = useRouter()
  const removeButtonRef = useRef<HTMLButtonElement>(null)
  const unavailable = unavailableLabel(item)
  const removal = useApiAction({
    request: () => removeFromCart(listing.id),
    describeFailure: describeRemoveFromCartFailure,
    onSuccess: async () => {
      await router.invalidate()
      onRemoved(item)
    },
  })

  useEffect(() => {
    if (focusRequest !== null) {
      removeButtonRef.current?.focus()
    }
  }, [focusRequest])

  return (
    <li className="flex flex-col gap-3 py-4">
      <div className="flex items-start gap-4">
        <CartItemPhoto imageUrl={item.imageUrl} />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <h3 className="font-display text-lg leading-snug font-bold">
            {listing.status === ListingStatus.Active ? (
              <Link
                to={ROUTES.listing}
                params={{ id: listing.id }}
                className={TITLE_LINK_CLASS}
              >
                {listing.title}
              </Link>
            ) : (
              listing.title
            )}
          </h3>
          {unavailable === null ? null : <StatusBadge label={unavailable} />}
          <p
            className={cn(
              'text-sm tabular-nums',
              unavailable !== null && 'text-muted-foreground line-through',
            )}
          >
            {formatMoney(listing.priceMinorUnits, listing.currency)},{' '}
            <ShippingCost
              minorUnits={listing.shippingMinorUnits}
              currency={listing.currency}
            />
          </p>
          {unavailable === null ? null : (
            <p className="text-sm text-muted-foreground">
              {unavailableNote(item)}
            </p>
          )}
          <Button
            ref={removeButtonRef}
            variant="outline"
            size="lg"
            onClick={removal.run}
            disabled={removal.isRunning}
            aria-busy={removal.isRunning}
            aria-label={`Remove ${listing.title} from your cart`}
            className="h-11 px-4"
          >
            {removal.isRunning ? 'Removing…' : 'Remove'}
          </Button>
        </div>
      </div>
      <FormAlert message={removal.error} />
    </li>
  )
}
