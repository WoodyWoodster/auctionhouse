import { useId } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { useFocusRequest } from '#/lib/forms/use-focus-request'
import { isPhotoLimitReached, photoAlt } from '#/lib/marketplace/photos'
import {
  type Listing,
  type ListingImage,
  responsiveImage,
} from '@auctionhouse/api-client'
import { PHOTO_LAYOUT } from '#/lib/marketplace/photo-display'
import { usePhotoManager } from '#/lib/marketplace/use-photo-manager'
import { AddPhotosControl } from './AddPhotosControl'
import { PHOTO_GRID_CLASS, PhotoThumbnail } from './PhotoThumbnail'
import { PhotoUploadList } from './PhotoUploadList'

export function PhotoManager({ listing }: { listing: Listing }) {
  const headingId = useId()
  const addInput = useFocusRequest<HTMLInputElement>()
  const manager = usePhotoManager(listing.id, listing.images)

  async function remove(photo: ListingImage) {
    if (await manager.remove(photo)) {
      addInput.requestFocus()
    }
  }

  return (
    <section
      aria-labelledby={headingId}
      className="@container flex flex-col gap-3"
    >
      <h4 id={headingId} className="type-ui font-semibold">
        Photos
        <span className="sr-only"> of {listing.title}</span>
      </h4>
      {manager.photos.length > 0 ? (
        <ul className={PHOTO_GRID_CLASS}>
          {manager.photos.map((photo, index) => (
            <PhotoThumbnail
              key={photo.url}
              image={responsiveImage(photo, PHOTO_LAYOUT.sellerPhotoGrid)}
              alt={photoAlt(listing.title, index)}
              isCover={index === 0}
              removal={{
                isRemoving: manager.removingUrl === photo.url,
                disabled: manager.isBusy,
                onRemove: () => remove(photo),
              }}
            />
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">
          No photos yet. A listing needs a photo before it can be published.
        </p>
      )}
      <AddPhotosControl
        target={listing.title}
        isUploading={manager.isUploading}
        disabled={manager.isBusy || isPhotoLimitReached(manager.photos.length)}
        inputRef={addInput.targetRef}
        onFiles={manager.add}
      />
      <PhotoUploadList uploads={manager.uploads} />
      <FormAlert message={manager.removeError} />
      <p role="status" className="text-sm empty:hidden">
        {manager.notice}
      </p>
    </section>
  )
}
