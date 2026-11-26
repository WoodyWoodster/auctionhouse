import { ListingStatus } from '@auctionhouse/domain'
import { Link, useRouter } from '@tanstack/react-router'
import { ImageIcon } from 'lucide-react'
import { FormAlert } from '#/components/forms/FormAlert'
import { ShippingCost } from '#/components/marketplace/ShippingCost'
import { StatusBadge } from '#/components/marketplace/StatusBadge'
import { Button } from '#/components/ui/button'
import { LISTING_STATUS_LABEL } from '@auctionhouse/api-client'
import { QUIET_CARD_CLASS } from '#/lib/layout'
import { canEditPhotos, photoAlt } from '#/lib/marketplace/photos'
import {
  describePublishFailure,
  publishListing,
} from '#/lib/marketplace/selling'
import type { GradedSellerListing } from '@auctionhouse/api-client'
import { useApiAction } from '#/lib/marketplace/use-api-action'
import { formatMoney } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import { EditListing } from './EditListing'
import { ListingPhotos } from './ListingPhotos'
import { PhotoManager } from './PhotoManager'
import { RemovalNotice } from './RemovalNotice'
import { WithdrawListing } from './WithdrawListing'

const TITLE_LINK_CLASS =
  'rounded-sm underline decoration-border-strong underline-offset-4 outline-none hover:decoration-foreground focus-visible:ring-3 focus-visible:ring-ring/50'

const DISCLOSURE_CLASS =
  'flex min-h-11 w-fit cursor-pointer items-center rounded-sm text-sm font-semibold text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

function photoCountLabel(count: number): string {
  if (count === 0) {
    return 'Add photos'
  }
  return count === 1 ? 'Manage photos (1)' : `Manage photos (${count})`
}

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
  const cover = listing.images.at(0)

  return (
    <li className={cn(QUIET_CARD_CLASS, 'flex flex-col gap-4 p-4 sm:p-5')}>
      <div className="flex items-start gap-4">
        {cover === undefined ? (
          <span
            aria-hidden="true"
            className="flex size-16 shrink-0 items-center justify-center rounded-xl border border-dashed border-border-strong bg-muted text-muted-foreground sm:size-20"
          >
            <ImageIcon className="size-6" />
          </span>
        ) : (
          <img
            src={cover.url}
            alt={photoAlt(listing.title, 0)}
            loading="lazy"
            decoding="async"
            className="size-16 shrink-0 rounded-xl border bg-muted object-cover sm:size-20"
          />
        )}
        <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-4 gap-y-2">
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
              <span className="font-semibold text-foreground">
                {formatMoney(listing.priceMinorUnits, listing.currency)}
              </span>
              ,{' '}
              <ShippingCost
                minorUnits={listing.shippingMinorUnits}
                currency={listing.currency}
              />
              , {listing.conditionLabel}, {listing.quantity} in
              stock
            </p>
          </div>
          <StatusBadge
            label={LISTING_STATUS_LABEL[listing.status]}
            needsAction={isDraft}
          />
        </div>
      </div>
      {listing.removalReason === null ? null : (
        <RemovalNotice listingId={listing.id} reason={listing.removalReason} />
      )}
      {canEditPhotos(listing.status) ? (
        <details open={isDraft} className="-my-1.5">
          <summary className={DISCLOSURE_CLASS}>
            {photoCountLabel(listing.images.length)}
          </summary>
          <div className="mt-3">
            <PhotoManager listing={listing} />
          </div>
        </details>
      ) : (
        <ListingPhotos listing={listing} />
      )}
      {isDraft ? (
        <div className="flex flex-col gap-3 border-t pt-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button
              size="lg"
              onClick={publish.run}
              disabled={publish.isRunning}
              aria-busy={publish.isRunning}
              className="h-11 px-6"
            >
              {publish.isRunning ? 'Publishing…' : 'Publish'}
            </Button>
            <p className="text-sm text-muted-foreground">
              Only you can see a draft. Publishing puts it on sale.
            </p>
          </div>
          <FormAlert message={publish.error} />
        </div>
      ) : null}
      {isDraft || listing.status === ListingStatus.Active ? (
        <>
          <details className="-my-1.5">
            <summary className={DISCLOSURE_CLASS}>Edit details</summary>
            <div className="mt-3">
              <EditListing
                key={`${listing.title}:${listing.priceMinorUnits}:${listing.quantity}`}
                listing={listing}
              />
            </div>
          </details>
          <WithdrawListing listingId={listing.id} isDraft={isDraft} />
        </>
      ) : null}
    </li>
  )
}
