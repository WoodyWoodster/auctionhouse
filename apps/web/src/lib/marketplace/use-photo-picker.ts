import { useEffect, useRef, useState } from 'react'
import {
  checkPhotoFile,
  isPhotoLimitReached,
  PHOTO_MESSAGE,
} from './photos'
import {
  type PhotoFailure,
  type UploadReport,
  usePhotoUploads,
} from './use-photo-uploads'

export interface ChosenPhoto {
  id: string
  file: File
  previewUrl: string
}

function release(photos: readonly ChosenPhoto[]) {
  for (const photo of photos) {
    URL.revokeObjectURL(photo.previewUrl)
  }
}

export function usePhotoPicker() {
  const [chosen, setChosen] = useState<readonly ChosenPhoto[]>([])
  const { uploads, isUploading, run, showFailures } = usePhotoUploads()
  const latestChosen = useRef(chosen)
  latestChosen.current = chosen

  useEffect(() => () => release(latestChosen.current), [])

  async function choose(files: readonly File[]) {
    const accepted: ChosenPhoto[] = []
    const rejected: PhotoFailure[] = []
    for (const file of files) {
      const check = isPhotoLimitReached(chosen.length + accepted.length)
        ? { ok: false as const, message: PHOTO_MESSAGE.limitReached }
        : await checkPhotoFile(file)
      if (check.ok) {
        accepted.push({
          id: crypto.randomUUID(),
          file,
          previewUrl: URL.createObjectURL(file),
        })
      } else {
        rejected.push({ name: file.name, message: check.message })
      }
    }
    setChosen((current) => [...current, ...accepted])
    showFailures(rejected)
  }

  function remove(photo: ChosenPhoto) {
    release([photo])
    setChosen((current) => current.filter(({ id }) => id !== photo.id))
  }

  async function uploadTo(listingId: string): Promise<UploadReport> {
    const report = await run({
      listingId,
      files: chosen.map(({ file }) => file),
      existingCount: 0,
      onAdded: () => undefined,
    })
    release(chosen)
    setChosen([])
    showFailures([])
    return report
  }

  return { chosen, uploads, isUploading, choose, remove, uploadTo }
}

export type PhotoPicker = ReturnType<typeof usePhotoPicker>
