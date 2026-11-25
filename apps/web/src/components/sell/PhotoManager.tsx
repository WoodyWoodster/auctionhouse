import { useId } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { useFocusRequest } from '#/lib/forms/use-focus-request'
import { isPhotoLimitReached, photoAlt } from '#/lib/marketplace/photos'
import type { Listing, ListingImage } from '@auctionhouse/api-client'
import { usePhotoManager } from '#/lib/marketplace/use-photo-manager'
import { AddPhotosControl } from './AddPhotosControl'
import { PhotoThumbnail } from './PhotoThumbnail'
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
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h4 id={headingId} className="sr-only">
        Photos of {listing.title}
      </h4>
      {manager.photos.length > 0 ? (
        <ul className="flex flex-wrap gap-3">
          {manager.photos.map((photo, index) => (
            <PhotoThumbnail
              key={photo.url}
              src={photo.url}
              alt={photoAlt(listing.title, index)}
              removal={{
                isRemoving: manager.removingUrl === photo.url,
                disabled: manager.isBusy,
                onRemove: () => remove(photo),
              }}
            />
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No photos yet.</p>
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
