import { ImagePlusIcon } from 'lucide-react'
import {
  type ChangeEvent,
  type DragEvent,
  type Ref,
  useId,
  useState,
} from 'react'
import { PHOTO_ACCEPT, PHOTO_RULES } from '#/lib/marketplace/photos'
import { cn } from '#/lib/utils'

export const ADD_PHOTOS_SIZE = { zone: 'zone', bar: 'bar' } as const
type AddPhotosSize = (typeof ADD_PHOTOS_SIZE)[keyof typeof ADD_PHOTOS_SIZE]

const SIZE_CLASS: Record<AddPhotosSize, string> = {
  [ADD_PHOTOS_SIZE.zone]:
    'min-h-36 flex-col gap-1 rounded-lg border-border-strong bg-surface py-6',
  [ADD_PHOTOS_SIZE.bar]:
    'min-h-11 flex-wrap gap-x-2 gap-y-0.5 rounded-md border-control bg-background py-2',
}

interface AddPhotosControlProps {
  target: string
  isUploading: boolean
  disabled: boolean
  inputRef: Ref<HTMLInputElement>
  onFiles: (files: File[]) => void
  size?: AddPhotosSize
}

export function AddPhotosControl({
  target,
  isUploading,
  disabled,
  inputRef,
  onFiles,
  size = ADD_PHOTOS_SIZE.bar,
}: AddPhotosControlProps) {
  const inputId = useId()
  const hintId = useId()
  const [isDraggingOver, setIsDraggingOver] = useState(false)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? [])
    event.currentTarget.value = ''
    if (files.length > 0) {
      onFiles(files)
    }
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setIsDraggingOver(!disabled)
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setIsDraggingOver(false)
    const files = Array.from(event.dataTransfer.files)
    if (!disabled && files.length > 0) {
      onFiles(files)
    }
  }

  return (
    <div className="relative flex flex-col gap-2">
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        multiple
        accept={PHOTO_ACCEPT}
        disabled={disabled}
        aria-describedby={hintId}
        onChange={handleChange}
        className="peer sr-only"
      />
      <label
        htmlFor={inputId}
        aria-busy={isUploading}
        onDragOver={handleDragOver}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={handleDrop}
        className={cn(
          'flex w-full cursor-pointer items-center justify-center border px-4 text-center text-sm transition-colors hover:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring peer-disabled:pointer-events-none peer-disabled:opacity-50',
          SIZE_CLASS[size],
          isDraggingOver && 'border-foreground bg-accent',
        )}
      >
        <ImagePlusIcon
          aria-hidden="true"
          strokeWidth={1.5}
          className={cn(
            'shrink-0 text-muted-foreground',
            size === ADD_PHOTOS_SIZE.zone ? 'mb-1 size-6' : 'size-5',
          )}
        />
        <span className="font-medium">
          {isUploading ? 'Uploading…' : 'Add photos'}
          <span className="sr-only"> to {target}</span>
        </span>
        <span className="hidden text-muted-foreground pointer-fine:inline">
          or drop them here
        </span>
      </label>
      <p id={hintId} className="type-small text-muted-foreground">
        {PHOTO_RULES}
      </p>
    </div>
  )
}
