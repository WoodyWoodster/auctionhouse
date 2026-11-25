import { useId, useRef } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { isPhotoLimitReached, photoAlt } from '#/lib/marketplace/photos'
import type { ListingImage, SellerListing } from '#/lib/marketplace/types'
import { usePhotoManager } from '#/lib/marketplace/use-photo-manager'
import { AddPhotosControl } from './AddPhotosControl'
import { PhotoThumbnail } from './PhotoThumbnail'
import { PhotoUploadList } from './PhotoUploadList'

const NO_SAVED_PHOTOS: readonly ListingImage[] = []

export function PhotoManager({ listing }: { listing: SellerListing }) {
  const headingId = useId()
  const addInputRef = useRef<HTMLInputElement>(null)
  const manager = usePhotoManager(
    listing.id,
    listing.images ?? NO_SAVED_PHOTOS,
  )

  async function remove(photo: ListingImage) {
    if (await manager.remove(photo)) {
      addInputRef.current?.focus()
    }
  }

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h4 id={headingId} className="font-medium">
        Photos
      </h4>
      {listing.images === null ? (
        <p className="max-w-prose text-sm text-muted-foreground">
          Photos added to this draft on an earlier visit are saved but cannot be
          shown here yet. Photos you add now appear below, and all of them show
          once the listing is published.
        </p>
      ) : null}
      {manager.photos.length > 0 ? (
        <ul className="flex flex-wrap gap-3">
          {manager.photos.map((photo, index) => (
            <PhotoThumbnail
              key={photo.url}
              photo={photo}
              alt={photoAlt(listing.title, index)}
              isRemoving={manager.removingUrl === photo.url}
              disabled={manager.isBusy}
              onRemove={() => remove(photo)}
            />
          ))}
        </ul>
      ) : null}
      {manager.photos.length === 0 && listing.images !== null ? (
        <p className="text-sm text-muted-foreground">No photos yet.</p>
      ) : null}
      <AddPhotosControl
        listingTitle={listing.title}
        isUploading={manager.isUploading}
        disabled={manager.isBusy || isPhotoLimitReached(manager.photos.length)}
        inputRef={addInputRef}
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
