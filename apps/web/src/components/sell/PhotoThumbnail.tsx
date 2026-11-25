import { Button } from '#/components/ui/button'
import type { ListingImage } from '#/lib/marketplace/types'

interface PhotoThumbnailProps {
  photo: ListingImage
  alt: string
  isRemoving: boolean
  disabled: boolean
  onRemove: () => void
}

export function PhotoThumbnail({
  photo,
  alt,
  isRemoving,
  disabled,
  onRemove,
}: PhotoThumbnailProps) {
  return (
    <li className="flex w-28 flex-col gap-2">
      <img
        src={photo.url}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="aspect-square w-full rounded-md border bg-muted object-cover"
      />
      <Button
        variant="outline"
        size="lg"
        onClick={onRemove}
        disabled={disabled}
        aria-busy={isRemoving}
        className="h-11"
      >
        {isRemoving ? 'Removing…' : 'Remove'}
        <span className="sr-only">: {alt}</span>
      </Button>
    </li>
  )
}
