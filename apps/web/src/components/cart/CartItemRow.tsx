import { ListingStatus } from '@auctionhouse/domain'
import { Link, useRouter } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { Thumbnail } from '#/components/common/Thumbnail'
import { FormAlert } from '#/components/forms/FormAlert'
import { STATUS_TONE, StatusBadge } from '#/components/marketplace/StatusBadge'
import { Button } from '#/components/ui/button'
import {
  cartItemPhoto,
  describeRemoveFromCartFailure,
  removeFromCart,
  unavailableLabel,
  unavailableNote,
} from '#/lib/marketplace/cart'
import { displayImage, PHOTO_LAYOUT } from '#/lib/marketplace/photo-display'
import { useApiAction } from '#/lib/marketplace/use-api-action'
import { CONDITION_LABEL, formatMoney } from '@auctionhouse/api-client'
import type { CartItem } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'

const TITLE_LINK_CLASS = 'rounded-sm underline-offset-4 hover:underline'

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
    <li className="flex flex-col gap-3 px-4 py-3 sm:px-6">
      <div className="flex items-start gap-3 sm:gap-4">
        <Thumbnail
          image={displayImage(cartItemPhoto(item), PHOTO_LAYOUT.cartRow)}
          className={cn(
            'w-16 shrink-0 rounded-sm',
            unavailable !== null && 'opacity-60',
          )}
        />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
          <h3 className="line-clamp-2 type-ui font-medium text-pretty">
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
          <p className="type-small text-muted-foreground">
            {CONDITION_LABEL[listing.condition]}
          </p>
          {unavailable === null ? null : (
            <div className="mt-1 flex flex-col items-start gap-1">
              <StatusBadge
                label={unavailable}
                tone={item.reserved ? STATUS_TONE.warning : STATUS_TONE.neutral}
              />
              <p className="type-small text-muted-foreground">
                {unavailableNote(item)}
              </p>
            </div>
          )}
        </div>
        <div className="flex shrink-0 flex-col items-end">
          <p
            className={cn(
              'type-price',
              unavailable !== null &&
                'font-normal text-muted-foreground line-through',
            )}
          >
            {formatMoney(listing.priceMinorUnits, listing.currency)}
          </p>
          <Button
            ref={removeButtonRef}
            variant="link"
            size="sm"
            onClick={removal.run}
            disabled={removal.isRunning}
            aria-busy={removal.isRunning}
            aria-label={`Remove ${listing.title} from your cart`}
            className="relative -mr-3 text-muted-foreground after:absolute after:inset-x-0 after:-inset-y-1.5 hover:text-foreground"
          >
            {removal.isRunning ? 'Removing…' : 'Remove'}
          </Button>
        </div>
      </div>
      <FormAlert message={removal.error} />
    </li>
  )
}
