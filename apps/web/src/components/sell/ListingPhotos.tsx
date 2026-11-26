import { photoAlt } from '#/lib/marketplace/photos'
import { type Listing, responsiveImage } from '@auctionhouse/api-client'
import { PHOTO_LAYOUT } from '#/lib/marketplace/photo-display'
import { PHOTO_GRID_CLASS, PhotoThumbnail } from './PhotoThumbnail'

export function ListingPhotos({ listing }: { listing: Listing }) {
  if (listing.images.length === 0) {
    return null
  }
  return (
    <div className="@container">
      <ul aria-label={`Photos of ${listing.title}`} className={PHOTO_GRID_CLASS}>
        {listing.images.map((photo, index) => (
          <PhotoThumbnail
            key={photo.url}
            image={responsiveImage(photo, PHOTO_LAYOUT.sellerPhotoGrid)}
            alt={photoAlt(listing.title, index)}
            isCover={index === 0}
          />
        ))}
      </ul>
    </div>
  )
}
