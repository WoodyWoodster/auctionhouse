import { ListingStatus } from '@auctionhouse/domain'
import type { Listing } from '@auctionhouse/api-client'
import { MessageSellerButton } from './MessageSellerButton'
import { ReportListing } from './ReportListing'

interface ListingContactProps {
  listing: Listing
  isSignedIn: boolean
}

export function ListingContact({ listing, isSignedIn }: ListingContactProps) {
  return (
    <div className="flex flex-col gap-3">
      <MessageSellerButton listingId={listing.id} isSignedIn={isSignedIn} />
      {listing.status === ListingStatus.Active ? (
        <ReportListing
          key={listing.id}
          listingId={listing.id}
          isSignedIn={isSignedIn}
        />
      ) : null}
    </div>
  )
}
