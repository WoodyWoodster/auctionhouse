import { ImageIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import {
  galleryAspectRatio,
  type ImageLayout,
  type ListingImage,
  responsiveImage,
} from '@auctionhouse/api-client'
import {
  IMAGE_PRIORITY,
  type ImagePriority,
  LOADING_ATTRIBUTES,
  PHOTO_LAYOUT,
} from '#/lib/marketplace/photo-display'
import { photoAlt } from '#/lib/marketplace/photos'
import { cn } from '#/lib/utils'

const STAGE_CLASS =
  'relative -mx-4 overflow-hidden bg-surface sm:-mx-6 md:mx-0 md:rounded-xl'

const STAGE_SLIDE_CLASS =
  'w-full shrink-0 snap-center md:max-h-[max(24rem,calc(100svh-10rem))]'

const STAGE_RATIO_LIMITS = { tallest: 4 / 5, widest: 3 / 2 } as const

interface GalleryImageProps {
  image: ListingImage
  layout: ImageLayout
  priority: ImagePriority
  alt: string
  className: string
}

function GalleryImage({
  image,
  layout,
  priority,
  alt,
  className,
}: GalleryImageProps) {
  const photo = responsiveImage(image, layout)
  return (
    <img
      {...LOADING_ATTRIBUTES[priority]}
      sizes={photo.sizes}
      srcSet={photo.srcSet}
      src={photo.src}
      width={photo.width}
      height={photo.height}
      alt={alt}
      decoding="async"
      className={className}
    />
  )
}

interface ListingGalleryProps {
  title: string
  images: readonly ListingImage[]
}

export function ListingGallery({ title, images }: ListingGalleryProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const hasSeveral = images.length > 1
  const stageStyle = {
    aspectRatio: String(galleryAspectRatio(images, STAGE_RATIO_LIMITS)),
  }
  const stageLayout = hasSeveral
    ? PHOTO_LAYOUT.galleryStageBesideThumbnails
    : PHOTO_LAYOUT.galleryStage

  function show(index: number) {
    const track = trackRef.current
    if (track !== null) {
      track.scrollTo({ left: index * track.clientWidth })
    }
    setSelectedIndex(index)
  }

  function followScroll() {
    const track = trackRef.current
    if (track !== null && track.clientWidth > 0) {
      setSelectedIndex(Math.round(track.scrollLeft / track.clientWidth))
    }
  }

  if (images.length === 0) {
    return (
      <div
        className={cn(
          STAGE_CLASS,
          'flex aspect-square items-center justify-center text-mat-foreground',
        )}
      >
        <ImageIcon aria-hidden="true" strokeWidth={1.5} className="size-8" />
        <span className="sr-only">This listing has no photos.</span>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'flex flex-col gap-3',
        hasSeveral && 'md:grid md:grid-cols-[auto_minmax(0,1fr)]',
      )}
    >
      <div className={STAGE_CLASS}>
        <div
          ref={trackRef}
          onScroll={followScroll}
          role={hasSeveral ? 'group' : undefined}
          aria-label={hasSeveral ? 'Photos' : undefined}
          tabIndex={hasSeveral ? 0 : undefined}
          className="scrollbar-none flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain -outline-offset-2!"
        >
          {images.map((image, index) => (
            <div
              key={image.url}
              style={stageStyle}
              className={STAGE_SLIDE_CLASS}
            >
              <GalleryImage
                image={image}
                layout={stageLayout}
                priority={
                  index === 0 ? IMAGE_PRIORITY.high : IMAGE_PRIORITY.lazy
                }
                alt={photoAlt(title, index)}
                className="size-full object-contain"
              />
            </div>
          ))}
        </div>
        {hasSeveral ? (
          <p
            aria-hidden="true"
            className="pointer-events-none absolute right-3 bottom-3 rounded-md bg-foreground/80 px-2 py-1 type-caption text-background tabular-nums md:hidden"
          >
            {selectedIndex + 1} / {images.length}
          </p>
        ) : null}
      </div>
      {hasSeveral ? (
        <div className="relative md:order-first md:w-16 xl:w-18">
          <ul
            aria-label="Choose a photo"
            className="scrollbar-none -mx-4 -my-1 flex gap-2 overflow-x-auto px-4 py-1 sm:-mx-6 sm:px-6 md:absolute md:-inset-1 md:m-0 md:flex-col md:overflow-x-visible md:overflow-y-auto md:p-1"
          >
            {images.map((image, index) => (
              <li key={image.url} className="shrink-0">
                <button
                  type="button"
                  onClick={() => show(index)}
                  aria-label={`Show photo ${index + 1} of ${images.length}`}
                  aria-current={index === selectedIndex ? 'true' : undefined}
                  className={cn(
                    'block size-14 overflow-hidden rounded-md border-2 bg-mat transition-colors md:size-16 xl:size-18',
                    index === selectedIndex
                      ? 'border-foreground'
                      : 'border-transparent hover:border-border-strong',
                  )}
                >
                  <GalleryImage
                    image={image}
                    layout={PHOTO_LAYOUT.galleryThumbnail}
                    priority={IMAGE_PRIORITY.lazy}
                    alt=""
                    className="size-full object-cover"
                  />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
