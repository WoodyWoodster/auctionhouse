import { ImagePlusIcon } from 'lucide-react'
import { type ChangeEvent, type Ref, useId } from 'react'
import { buttonVariants } from '#/components/ui/button'
import { PHOTO_ACCEPT, PHOTO_RULES } from '#/lib/marketplace/photos'
import { cn } from '#/lib/utils'

interface AddPhotosControlProps {
  target: string
  isUploading: boolean
  disabled: boolean
  inputRef: Ref<HTMLInputElement>
  onFiles: (files: File[]) => void
}

export function AddPhotosControl({
  target,
  isUploading,
  disabled,
  inputRef,
  onFiles,
}: AddPhotosControlProps) {
  const inputId = useId()
  const hintId = useId()

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? [])
    event.currentTarget.value = ''
    if (files.length > 0) {
      onFiles(files)
    }
  }

  return (
    <div className="relative flex flex-col items-start gap-2">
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
        className={cn(
          buttonVariants({ variant: 'outline', size: 'lg' }),
          'h-11 cursor-pointer px-4 peer-focus-visible:border-ring peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50 peer-disabled:pointer-events-none peer-disabled:opacity-50',
        )}
      >
        <ImagePlusIcon aria-hidden="true" />
        {isUploading ? 'Uploading…' : 'Add photos'}
        <span className="sr-only"> to {target}</span>
      </label>
      <p id={hintId} className="text-sm text-muted-foreground">
        {PHOTO_RULES}
      </p>
    </div>
  )
}
