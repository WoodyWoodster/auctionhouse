import { useState } from 'react'
import {
  describeRemoveFailure,
  describeUploadOutcome,
  removePhoto,
} from './photos'
import type { ListingImage } from '@auctionhouse/api-client'
import { usePhotoUploads } from './use-photo-uploads'

export function usePhotoManager(
  listingId: string,
  savedPhotos: readonly ListingImage[],
) {
  const [photos, setPhotos] = useState<readonly ListingImage[]>(savedPhotos)
  const [removingUrl, setRemovingUrl] = useState<string | null>(null)
  const [removeError, setRemoveError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const { uploads, isUploading, run } = usePhotoUploads()

  async function add(files: readonly File[]) {
    setRemoveError(null)
    setNotice(null)
    const report = await run({
      listingId,
      files,
      existingCount: photos.length,
      onAdded: (photo) => setPhotos((current) => [...current, photo]),
    })
    setNotice(describeUploadOutcome(report.added, report.failures.length))
  }

  async function remove(photo: ListingImage): Promise<boolean> {
    setRemovingUrl(photo.url)
    setRemoveError(null)
    setNotice(null)
    const result = await removePhoto(listingId, photo)
    if (result.ok) {
      setPhotos((current) => current.filter(({ url }) => url !== photo.url))
      setNotice('Photo removed.')
    } else {
      setRemoveError(describeRemoveFailure(result.failure))
    }
    setRemovingUrl(null)
    return result.ok
  }

  return {
    photos,
    uploads,
    isUploading,
    removingUrl,
    removeError,
    notice,
    isBusy: isUploading || removingUrl !== null,
    add,
    remove,
  }
}
