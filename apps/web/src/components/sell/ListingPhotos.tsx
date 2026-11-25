import { photoAlt } from '#/lib/marketplace/photos'
import type { Listing } from '@auctionhouse/api-client'
import { PhotoThumbnail } from './PhotoThumbnail'

export function ListingPhotos({ listing }: { listing: Listing }) {
  if (listing.images.length === 0) {
    return null
  }
  return (
    <ul aria-label={`Photos of ${listing.title}`} className="flex flex-wrap gap-3">
      {listing.images.map((photo, index) => (
        <PhotoThumbnail
          key={photo.url}
          src={photo.url}
          alt={photoAlt(listing.title, index)}
        />
      ))}
    </ul>
  )
}
