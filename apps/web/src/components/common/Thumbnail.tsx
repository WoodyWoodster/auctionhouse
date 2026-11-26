import { ImageIcon } from 'lucide-react'
import { type SyntheticEvent, useCallback, useState } from 'react'
import { cn } from '#/lib/utils'

const IMAGE_FIT = { cover: 'cover', contain: 'contain' } as const
type ImageFit = (typeof IMAGE_FIT)[keyof typeof IMAGE_FIT]

const FIT_CLASS: Record<ImageFit, string> = {
  [IMAGE_FIT.cover]: 'object-cover',
  [IMAGE_FIT.contain]: 'object-contain',
}

const COVER_RATIO = { min: 0.62, max: 1.6 } as const

const IMAGE_LOADING = { lazy: 'lazy', eager: 'eager' } as const

function fitFor(image: HTMLImageElement): ImageFit {
  if (image.naturalWidth === 0 || image.naturalHeight === 0) {
    return IMAGE_FIT.cover
  }
  const ratio = image.naturalWidth / image.naturalHeight
  return ratio >= COVER_RATIO.min && ratio <= COVER_RATIO.max
    ? IMAGE_FIT.cover
    : IMAGE_FIT.contain
}

interface ThumbnailProps {
  src: string | undefined
  alt?: string
  loading?: keyof typeof IMAGE_LOADING
  className?: string
}

export function Thumbnail({
  src,
  alt = '',
  loading = IMAGE_LOADING.lazy,
  className,
}: ThumbnailProps) {
  const [fit, setFit] = useState<ImageFit>(IMAGE_FIT.cover)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const measure = useCallback((image: HTMLImageElement | null) => {
    if (image !== null && image.complete) {
      setFit(fitFor(image))
    }
  }, [])

  return (
    <div
      className={cn(
        'relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-mat text-mat-foreground after:pointer-events-none after:absolute after:inset-0 after:bg-foreground/4',
        className,
      )}
    >
      {src === undefined || src === failedSrc ? (
        <ImageIcon
          aria-hidden="true"
          strokeWidth={1.5}
          className="size-8 max-h-1/2 max-w-1/2"
        />
      ) : (
        <img
          ref={measure}
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          onLoad={(event: SyntheticEvent<HTMLImageElement>) =>
            measure(event.currentTarget)
          }
          onError={() => setFailedSrc(src)}
          className={cn('size-full', FIT_CLASS[fit])}
        />
      )}
    </div>
  )
}
