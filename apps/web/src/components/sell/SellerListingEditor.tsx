import { ListingStatus } from '@auctionhouse/domain'
import type { GradedSellerListing } from '@auctionhouse/api-client'
import { EditListing } from './EditListing'
import { PhotoManager } from './PhotoManager'
import { WithdrawListing } from './WithdrawListing'

export function SellerListingEditor({
  listing,
}: {
  listing: GradedSellerListing
}) {
  const isDraft = listing.status === ListingStatus.Draft

  return (
    <div className="grid gap-x-8 gap-y-6 @4xl:grid-cols-[18rem_minmax(0,1fr)] @4xl:items-start">
      <PhotoManager listing={listing} />
      <div className="flex min-w-0 flex-col gap-6">
        <section className="flex flex-col gap-3">
          <h4 className="type-ui font-semibold">Details</h4>
          <EditListing
            key={`${listing.title}:${listing.priceMinorUnits}:${listing.quantity}`}
            listing={listing}
          />
        </section>
        <div className="border-t pt-4">
          <WithdrawListing listingId={listing.id} isDraft={isDraft} />
        </div>
      </div>
    </div>
  )
}
