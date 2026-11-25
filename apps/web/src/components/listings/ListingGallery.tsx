import { useState } from 'react'
import { photoAlt } from '#/lib/marketplace/photos'
import type { ListingImage } from '#/lib/marketplace/types'
import { cn } from '#/lib/utils'

interface ListingGalleryProps {
  title: string
  images: readonly ListingImage[]
}

export function ListingGallery({ title, images }: ListingGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const selected = images[selectedIndex]

  if (selected === undefined) {
    return null
  }

  return (
    <div className="mb-8 flex flex-col gap-3">
      <div className="aspect-4/3 overflow-hidden rounded-lg border bg-muted">
        <img
          src={selected.url}
          alt={photoAlt(title, selectedIndex)}
          loading={selectedIndex === 0 ? 'eager' : 'lazy'}
          decoding="async"
          className="size-full object-contain"
        />
      </div>
      {images.length > 1 ? (
        <ul aria-label="Choose a photo" className="flex flex-wrap gap-2">
          {images.map((image, index) => (
            <li key={image.url}>
              <button
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`Show photo ${index + 1} of ${images.length}`}
                aria-current={index === selectedIndex ? 'true' : undefined}
                className={cn(
                  'block size-16 overflow-hidden rounded-md border bg-muted outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:size-20',
                  index === selectedIndex
                    ? 'border-foreground ring-1 ring-foreground'
                    : 'hover:border-input',
                )}
              >
                <img
                  src={image.url}
                  alt=""
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="size-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
