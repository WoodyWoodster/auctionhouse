import { CircleAlertIcon, ClockIcon, UploadIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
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

const STATE_ICON: Record<UploadState, LucideIcon> = {
  [UPLOAD_STATE.waiting]: ClockIcon,
  [UPLOAD_STATE.uploading]: UploadIcon,
  [UPLOAD_STATE.failed]: CircleAlertIcon,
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
    <ul
      aria-label="Photos being added"
      className="flex flex-col divide-y rounded-md border text-sm"
    >
      {uploads.map((upload) => {
        const Icon = STATE_ICON[upload.state]
        const isFailed = upload.state === UPLOAD_STATE.failed
        return (
          <li
            key={upload.id}
            aria-busy={upload.state === UPLOAD_STATE.uploading}
            className="flex items-start gap-2 px-3 py-2"
          >
            <Icon
              aria-hidden="true"
              className={cn(
                'mt-0.5 size-4 shrink-0',
                isFailed ? 'text-destructive' : 'text-muted-foreground',
              )}
            />
            <span className="min-w-0">
              <span className="block font-medium break-all">{upload.name}</span>
              <span
                className={cn(
                  'block',
                  isFailed ? 'text-destructive' : 'text-muted-foreground',
                )}
              >
                {upload.message ?? PROGRESS_LABEL[upload.state]}
              </span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}
