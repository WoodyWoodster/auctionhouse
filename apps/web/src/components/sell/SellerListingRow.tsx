import { ListingStatus } from '@auctionhouse/domain'
import { Link, useRouter } from '@tanstack/react-router'
import { useId, useState } from 'react'
import { Thumbnail } from '#/components/common/Thumbnail'
import { FormAlert } from '#/components/forms/FormAlert'
import { ShippingCost } from '#/components/marketplace/ShippingCost'
import {
  STATUS_TONE,
  StatusBadge,
  type StatusTone,
} from '#/components/marketplace/StatusBadge'
import { Button } from '#/components/ui/button'
import { LISTING_STATUS_LABEL, formatMoney } from '@auctionhouse/api-client'
import type { GradedSellerListing } from '@auctionhouse/api-client'
import { displayImage, PHOTO_LAYOUT } from '#/lib/marketplace/photo-display'
import { canEditPhotos, photoAlt } from '#/lib/marketplace/photos'
import {
  describePublishFailure,
  publishListing,
} from '#/lib/marketplace/selling'
import { useApiAction } from '#/lib/marketplace/use-api-action'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import { ListingPhotos } from './ListingPhotos'
import { RemovalNotice } from './RemovalNotice'
import { SellerListingEditor } from './SellerListingEditor'
import {
  LISTING_TABLE_END_PADDING_CLASS,
  LISTING_TABLE_ROW_CLASS,
  LISTING_TABLE_START_PADDING_CLASS,
} from './seller-listing-grid'

const TONE_BY_STATUS: Record<ListingStatus, StatusTone> = {
  [ListingStatus.Draft]: STATUS_TONE.warning,
  [ListingStatus.Active]: STATUS_TONE.success,
  [ListingStatus.Sold]: STATUS_TONE.solid,
  [ListingStatus.Removed]: STATUS_TONE.danger,
  [ListingStatus.Suspended]: STATUS_TONE.danger,
}

const FULL_ROW_CLASS = cn(
  LISTING_TABLE_START_PADDING_CLASS,
  LISTING_TABLE_END_PADDING_CLASS,
  'col-span-full',
)
const DETAIL_CLASS = cn(FULL_ROW_CLASS, 'border-t bg-surface py-4')

export function SellerListingRow({
  listing,
}: {
  listing: GradedSellerListing
}) {
  const router = useRouter()
  const detailId = useId()
  const isDraft = listing.status === ListingStatus.Draft
  const isEditable = canEditPhotos(listing.status)
  const hasPhotos = listing.images.length > 0
  const [isOpen, setIsOpen] = useState(isDraft && !hasPhotos)
  const publish = useApiAction({
    request: () => publishListing(listing.id),
    describeFailure: describePublishFailure,
    onSuccess: () => router.invalidate(),
  })
  const hasDetail = isEditable || hasPhotos
  const openLabel = isEditable ? 'Edit' : 'Photos'

  return (
    <li className={LISTING_TABLE_ROW_CLASS}>
      <div
        className={cn(
          LISTING_TABLE_ROW_CLASS,
          'gap-y-2 py-3 @2xl:items-center @2xl:py-2.5',
        )}
      >
        <div
          className={cn(
            LISTING_TABLE_START_PADDING_CLASS,
            'row-span-2 @2xl:row-span-1',
          )}
        >
          <Thumbnail
            image={displayImage(listing.images.at(0), PHOTO_LAYOUT.sellerRow)}
            alt={hasPhotos ? photoAlt(listing.title, 0) : ''}
            className="rounded-md"
          />
        </div>
        <div className="col-start-2 min-w-0">
          <h3 className="line-clamp-2 type-ui font-medium">
            {listing.status === ListingStatus.Active ? (
              <Link
                to={ROUTES.listing}
                params={{ id: listing.id }}
                className="rounded-sm underline-offset-4 hover:underline"
              >
                {listing.title}
              </Link>
            ) : (
              listing.title
            )}
          </h3>
          <p className="truncate type-small text-muted-foreground tabular-nums">
            {listing.conditionLabel}
            {' · '}
            <ShippingCost
              minorUnits={listing.shippingMinorUnits}
              currency={listing.currency}
            />
          </p>
        </div>
        <div
          className={cn(
            LISTING_TABLE_END_PADDING_CLASS,
            'col-start-3 row-start-1 justify-self-end @2xl:col-start-5 @2xl:justify-self-start @2xl:pr-0',
          )}
        >
          <StatusBadge
            label={LISTING_STATUS_LABEL[listing.status]}
            tone={TONE_BY_STATUS[listing.status]}
          />
        </div>
        <div
          className={cn(
            LISTING_TABLE_END_PADDING_CLASS,
            'col-span-2 col-start-2 row-start-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 @2xl:contents',
          )}
        >
          <p className="flex gap-x-1.5 type-ui tabular-nums @2xl:contents">
            <span className="font-semibold @2xl:col-start-3 @2xl:row-start-1 @2xl:text-right">
              <span className="sr-only">Price </span>
              {formatMoney(listing.priceMinorUnits, listing.currency)}
            </span>
            <span aria-hidden="true" className="text-subtle @2xl:hidden">
              ·
            </span>
            <span className="text-muted-foreground @2xl:col-start-4 @2xl:row-start-1 @2xl:text-right @2xl:text-foreground">
              {listing.quantity}
              <span className="@2xl:sr-only"> in stock</span>
            </span>
          </p>
          <div className="flex flex-wrap gap-2 empty:hidden @2xl:col-start-6 @2xl:row-start-1 @2xl:justify-end @2xl:pr-4">
            {isDraft ? (
              <Button
                size="sm"
                onClick={publish.run}
                disabled={publish.isRunning}
                aria-busy={publish.isRunning}
              >
                {publish.isRunning ? 'Publishing…' : 'Publish'}
                <span className="sr-only">: {listing.title}</span>
              </Button>
            ) : null}
            {hasDetail ? (
              <Button
                variant="outline"
                size="sm"
                aria-expanded={isOpen}
                aria-controls={detailId}
                onClick={() => setIsOpen((current) => !current)}
              >
                {isOpen ? 'Close' : openLabel}
                <span className="sr-only">: {listing.title}</span>
              </Button>
            ) : null}
          </div>
        </div>
        {publish.error === null ? null : (
          <div className={FULL_ROW_CLASS}>
            <FormAlert message={publish.error} />
          </div>
        )}
      </div>
      {listing.removalReason === null ? null : (
        <div className={DETAIL_CLASS}>
          <RemovalNotice
            listingId={listing.id}
            reason={listing.removalReason}
          />
        </div>
      )}
      {hasDetail ? (
        <div id={detailId} hidden={!isOpen} className={DETAIL_CLASS}>
          {isEditable ? (
            <SellerListingEditor listing={listing} />
          ) : (
            <ListingPhotos listing={listing} />
          )}
        </div>
      ) : null}
    </li>
  )
}
