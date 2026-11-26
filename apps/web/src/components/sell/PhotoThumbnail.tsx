import { XIcon } from 'lucide-react'
import { Thumbnail } from '#/components/common/Thumbnail'
import type { DisplayImage } from '#/lib/marketplace/photo-display'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { cn } from '#/lib/utils'

export const PHOTO_GRID_CLASS =
  'grid grid-cols-3 gap-2 @sm:grid-cols-4 @2xl:grid-cols-6 @4xl:grid-cols-8'

interface PhotoThumbnailProps {
  image: DisplayImage
  alt: string
  isCover: boolean
  removal?: {
    isRemoving: boolean
    disabled: boolean
    onRemove: () => void
  }
}

export function PhotoThumbnail({
  image,
  alt,
  isCover,
  removal,
}: PhotoThumbnailProps) {
  return (
    <li className="relative">
      <Thumbnail
        image={image}
        alt={alt}
        className={cn(
          'rounded-md',
          removal?.isRemoving === true && 'opacity-50',
        )}
      />
      {isCover ? (
        <Badge variant="solid" className="absolute bottom-1.5 left-1.5">
          Cover
        </Badge>
      ) : null}
      {removal === undefined ? null : (
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          onClick={removal.onRemove}
          disabled={removal.disabled}
          aria-busy={removal.isRemoving}
          className="absolute top-1.5 right-1.5"
        >
          <XIcon aria-hidden="true" />
          <span className="sr-only">
            {removal.isRemoving ? 'Removing' : 'Remove'}: {alt}
          </span>
        </Button>
      )}
    </li>
  )
}
