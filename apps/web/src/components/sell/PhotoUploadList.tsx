import {
  type PhotoUpload,
  UPLOAD_STATE,
  type UploadState,
} from '#/lib/marketplace/use-photo-uploads'
import { cn } from '#/lib/utils'

const PROGRESS_LABEL: Record<UploadState, string> = {
  [UPLOAD_STATE.waiting]: 'Waiting to upload',
  [UPLOAD_STATE.uploading]: 'Uploading…',
  [UPLOAD_STATE.failed]: 'Could not be added.',
}

export function PhotoUploadList({
  uploads,
}: {
  uploads: readonly PhotoUpload[]
}) {
  if (uploads.length === 0) {
    return null
  }
  return (
    <ul aria-label="Photos being added" className="flex flex-col gap-2 text-sm">
      {uploads.map((upload) => (
        <li
          key={upload.id}
          aria-busy={upload.state === UPLOAD_STATE.uploading}
          className={cn(
            'rounded-md border px-3 py-2',
            upload.state === UPLOAD_STATE.failed
              ? 'border-destructive/40 text-destructive'
              : 'text-muted-foreground',
          )}
        >
          <span className="font-medium break-all">{upload.name}</span>
          <span className="block">
            {upload.message ?? PROGRESS_LABEL[upload.state]}
          </span>
        </li>
      ))}
    </ul>
  )
}
