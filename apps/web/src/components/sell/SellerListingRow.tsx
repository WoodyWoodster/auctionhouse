import { ListingStatus } from '@auctionhouse/domain'
import { Link, useRouter } from '@tanstack/react-router'
import { FormAlert } from '#/components/forms/FormAlert'
import { ShippingCost } from '#/components/marketplace/ShippingCost'
import { StatusBadge } from '#/components/marketplace/StatusBadge'
import { Button } from '#/components/ui/button'
import { LISTING_STATUS_LABEL } from '@auctionhouse/api-client'
import { canEditPhotos } from '#/lib/marketplace/photos'
import {
  describePublishFailure,
  publishListing,
} from '#/lib/marketplace/selling'
import type { GradedSellerListing } from '@auctionhouse/api-client'
import { useApiAction } from '#/lib/marketplace/use-api-action'
import { formatMoney } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { ListingPhotos } from './ListingPhotos'
import { PhotoManager } from './PhotoManager'
import { RemovalNotice } from './RemovalNotice'

const TITLE_LINK_CLASS =
  'rounded-sm underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

export function SellerListingRow({
  listing,
}: {
  listing: GradedSellerListing
}) {
  const router = useRouter()
  const publish = useApiAction({
    request: () => publishListing(listing.id),
    describeFailure: describePublishFailure,
    onSuccess: () => router.invalidate(),
  })
  const isDraft = listing.status === ListingStatus.Draft

  return (
    <li className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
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
          <p className="mt-1 text-sm text-muted-foreground tabular-nums">
            {formatMoney(listing.priceMinorUnits, listing.currency)},{' '}
            <ShippingCost
              minorUnits={listing.shippingMinorUnits}
              currency={listing.currency}
            />
            , {listing.conditionLabel}, {listing.quantity} in
            stock
          </p>
        </div>
        <StatusBadge label={LISTING_STATUS_LABEL[listing.status]} />
      </div>
      {listing.removalReason === null ? null : (
        <RemovalNotice reason={listing.removalReason} />
      )}
      {canEditPhotos(listing.status) ? (
        <PhotoManager listing={listing} />
      ) : (
        <ListingPhotos listing={listing} />
      )}
      {isDraft ? (
        <div className="flex flex-col items-start gap-3">
          <Button
            variant="outline"
            size="lg"
            onClick={publish.run}
            disabled={publish.isRunning}
            aria-busy={publish.isRunning}
            className="h-11 px-4"
          >
            {publish.isRunning ? 'Publishing…' : 'Publish'}
          </Button>
          <FormAlert message={publish.error} />
        </div>
      ) : null}
    </li>
  )
}
