import { useState } from 'react'
import {
  checkPhotoFile,
  describeUploadFailure,
  isFileFailure,
  isPhotoLimitFailure,
  isPhotoLimitReached,
  PHOTO_MESSAGE,
  uploadPhoto,
} from './photos'
import type { ListingImage } from '@auctionhouse/api-client'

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

export interface PhotoFailure {
  name: string
  message: string
}

export interface UploadReport {
  added: number
  failures: PhotoFailure[]
}

interface UploadRun {
  listingId: string
  files: readonly File[]
  existingCount: number
  onAdded: (photo: ListingImage) => void
}

const UPLOAD_OUTCOME = {
  added: 'added',
  rejected: 'rejected',
  full: 'full',
  blocked: 'blocked',
} as const
type UploadOutcome = (typeof UPLOAD_OUTCOME)[keyof typeof UPLOAD_OUTCOME]

type UploadAttempt =
  | { outcome: typeof UPLOAD_OUTCOME.added; photo: ListingImage }
  | { outcome: Exclude<UploadOutcome, 'added'>; message: string }

async function attemptUpload(
  listingId: string,
  file: File,
  onStart: () => void,
): Promise<UploadAttempt> {
  const check = await checkPhotoFile(file)
  if (!check.ok) {
    return { outcome: UPLOAD_OUTCOME.rejected, message: check.message }
  }
  onStart()
  const result = await uploadPhoto(listingId, file, check.format)
  if (result.ok) {
    return { outcome: UPLOAD_OUTCOME.added, photo: result.value }
  }
  const message = describeUploadFailure(result.failure)
  if (isPhotoLimitFailure(result.failure)) {
    return { outcome: UPLOAD_OUTCOME.full, message }
  }
  return {
    outcome: isFileFailure(result.failure)
      ? UPLOAD_OUTCOME.rejected
      : UPLOAD_OUTCOME.blocked,
    message,
  }
}

function failedUpload({ name, message }: PhotoFailure): PhotoUpload {
  return {
    id: crypto.randomUUID(),
    name,
    state: UPLOAD_STATE.failed,
    message,
  }
}

export function usePhotoUploads() {
  const [uploads, setUploads] = useState<readonly PhotoUpload[]>([])
  const [isUploading, setIsUploading] = useState(false)

  function update(id: string, change: Partial<PhotoUpload>) {
    setUploads((current) =>
      current.map((upload) =>
        upload.id === id ? { ...upload, ...change } : upload,
      ),
    )
  }

  async function run({
    listingId,
    files,
    existingCount,
    onAdded,
  }: UploadRun): Promise<UploadReport> {
    const queue = files.map((file) => ({ id: crypto.randomUUID(), file }))
    setUploads(
      queue.map(({ id, file }) => ({
        id,
        name: file.name,
        state: UPLOAD_STATE.waiting,
        message: null,
      })),
    )
    setIsUploading(true)

    const failures: PhotoFailure[] = []
    let added = 0
    let isFull = false
    let isBlocked = false

    function fail(id: string, name: string, message: string) {
      failures.push({ name, message })
      update(id, { state: UPLOAD_STATE.failed, message })
    }

    for (const { id, file } of queue) {
      if (isBlocked) {
        fail(id, file.name, PHOTO_MESSAGE.skipped)
      } else if (isFull || isPhotoLimitReached(existingCount + added)) {
        fail(id, file.name, PHOTO_MESSAGE.limitReached)
      } else {
        const attempt = await attemptUpload(listingId, file, () =>
          update(id, { state: UPLOAD_STATE.uploading }),
        )
        if (attempt.outcome === UPLOAD_OUTCOME.added) {
          added += 1
          onAdded(attempt.photo)
          setUploads((current) => current.filter((upload) => upload.id !== id))
        } else {
          fail(id, file.name, attempt.message)
          isFull = attempt.outcome === UPLOAD_OUTCOME.full
          isBlocked = attempt.outcome === UPLOAD_OUTCOME.blocked
        }
      }
    }

    setIsUploading(false)
    return { added, failures }
  }

  function showFailures(failures: readonly PhotoFailure[]) {
    setUploads(failures.map(failedUpload))
  }

  return { uploads, isUploading, run, showFailures }
}
