import { ImageIcon } from 'lucide-react'
import { type SyntheticEvent, useCallback, useState } from 'react'
import {
  type DisplayImage,
  IMAGE_PRIORITY,
  type ImagePriority,
  LOADING_ATTRIBUTES,
} from '#/lib/marketplace/photo-display'
import { cn } from '#/lib/utils'

const IMAGE_FIT = { cover: 'cover', contain: 'contain' } as const
type ImageFit = (typeof IMAGE_FIT)[keyof typeof IMAGE_FIT]

const FIT_CLASS: Record<ImageFit, string> = {
  [IMAGE_FIT.cover]: 'object-cover',
  [IMAGE_FIT.contain]: 'object-contain',
}

const COVER_RATIO = { min: 0.62, max: 1.6 } as const

function fitFor(width: number, height: number): ImageFit {
  if (width === 0 || height === 0) {
    return IMAGE_FIT.cover
  }
  const ratio = width / height
  return ratio >= COVER_RATIO.min && ratio <= COVER_RATIO.max
    ? IMAGE_FIT.cover
    : IMAGE_FIT.contain
}

function recordedFit(image: DisplayImage | undefined): ImageFit | null {
  return image?.width === undefined || image.height === undefined
    ? null
    : fitFor(image.width, image.height)
}

interface ThumbnailProps {
  image: DisplayImage | undefined
  alt?: string
  priority?: ImagePriority
  className?: string
}

export function Thumbnail({
  image,
  alt = '',
  priority = IMAGE_PRIORITY.lazy,
  className,
}: ThumbnailProps) {
  const fromDimensions = recordedFit(image)
  const [measuredFit, setMeasuredFit] = useState<ImageFit>(IMAGE_FIT.cover)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const measure = useCallback((element: HTMLImageElement | null) => {
    if (element !== null && element.complete) {
      setMeasuredFit(fitFor(element.naturalWidth, element.naturalHeight))
    }
  }, [])
  const measuresOnLoad = fromDimensions === null

  return (
    <div
      className={cn(
        'relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-mat text-mat-foreground after:pointer-events-none after:absolute after:inset-0 after:bg-foreground/4',
        className,
      )}
    >
      {image === undefined || image.src === failedSrc ? (
        <ImageIcon
          aria-hidden="true"
          strokeWidth={1.5}
          className="size-8 max-h-1/2 max-w-1/2"
        />
      ) : (
        <img
          ref={measuresOnLoad ? measure : undefined}
          {...LOADING_ATTRIBUTES[priority]}
          sizes={image.sizes}
          srcSet={image.srcSet}
          src={image.src}
          width={image.width}
          height={image.height}
          alt={alt}
          decoding="async"
          onLoad={
            measuresOnLoad
              ? (event: SyntheticEvent<HTMLImageElement>) =>
                  measure(event.currentTarget)
              : undefined
          }
          onError={() => setFailedSrc(image.src)}
          className={cn('size-full', FIT_CLASS[fromDimensions ?? measuredFit])}
        />
      )}
    </div>
  )
}
