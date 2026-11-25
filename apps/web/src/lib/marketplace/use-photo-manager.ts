import { useState } from 'react'
import {
  checkPhotoFile,
  describeRemoveFailure,
  describeUploadFailure,
  describeUploadOutcome,
  isFileFailure,
  isPhotoLimitFailure,
  isPhotoLimitReached,
  PHOTO_MESSAGE,
  removePhoto,
  uploadPhoto,
} from './photos'
import type { ListingImage } from './types'

export const UPLOAD_STATE = {
  waiting: 'waiting',
  uploading: 'uploading',
  failed: 'failed',
} as const
export type UploadState = (typeof UPLOAD_STATE)[keyof typeof UPLOAD_STATE]

export interface PhotoUpload {
  id: string
  name: string
  state: UploadState
  message: string | null
}

const UPLOAD_OUTCOME = {
  added: 'added',
  rejected: 'rejected',
  full: 'full',
  blocked: 'blocked',
} as const
type UploadOutcome = (typeof UPLOAD_OUTCOME)[keyof typeof UPLOAD_OUTCOME]

interface QueuedFile {
  id: string
  file: File
}

export function usePhotoManager(
  listingId: string,
  savedPhotos: readonly ListingImage[],
) {
  const [photos, setPhotos] = useState<readonly ListingImage[]>(savedPhotos)
  const [uploads, setUploads] = useState<readonly PhotoUpload[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [removingUrl, setRemovingUrl] = useState<string | null>(null)
  const [removeError, setRemoveError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  function update(id: string, change: Partial<PhotoUpload>) {
    setUploads((current) =>
      current.map((upload) =>
        upload.id === id ? { ...upload, ...change } : upload,
      ),
    )
  }

  function fail(id: string, message: string) {
    update(id, { state: UPLOAD_STATE.failed, message })
  }

  async function uploadOne({ id, file }: QueuedFile): Promise<UploadOutcome> {
    const check = await checkPhotoFile(file)
    if (!check.ok) {
      fail(id, check.message)
      return UPLOAD_OUTCOME.rejected
    }
    update(id, { state: UPLOAD_STATE.uploading })
    const result = await uploadPhoto(listingId, file, check.format)
    if (result.ok) {
      setPhotos((current) => [...current, result.value])
      setUploads((current) => current.filter((upload) => upload.id !== id))
      return UPLOAD_OUTCOME.added
    }
    fail(id, describeUploadFailure(result.failure))
    if (isPhotoLimitFailure(result.failure)) {
      return UPLOAD_OUTCOME.full
    }
    return isFileFailure(result.failure)
      ? UPLOAD_OUTCOME.rejected
      : UPLOAD_OUTCOME.blocked
  }

  async function add(files: readonly File[]) {
    const queue = files.map((file) => ({ id: crypto.randomUUID(), file }))
    setUploads(
      queue.map(({ id, file }) => ({
        id,
        name: file.name,
        state: UPLOAD_STATE.waiting,
        message: null,
      })),
    )
    setRemoveError(null)
    setNotice(null)
    setIsUploading(true)

    let added = 0
    let isFull = false
    let isBlocked = false
    for (const queued of queue) {
      if (isBlocked) {
        fail(queued.id, PHOTO_MESSAGE.skipped)
      } else if (isFull || isPhotoLimitReached(photos.length + added)) {
        fail(queued.id, PHOTO_MESSAGE.limitReached)
      } else {
        const outcome = await uploadOne(queued)
        added += outcome === UPLOAD_OUTCOME.added ? 1 : 0
        isFull = outcome === UPLOAD_OUTCOME.full
        isBlocked = outcome === UPLOAD_OUTCOME.blocked
      }
    }

    setNotice(describeUploadOutcome(added, queue.length - added))
    setIsUploading(false)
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
