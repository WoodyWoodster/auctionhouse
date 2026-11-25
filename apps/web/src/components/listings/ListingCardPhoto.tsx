import { ImageOffIcon } from 'lucide-react'
import type { ListingImage } from '@auctionhouse/api-client'

const FRAME_CLASS =
  'aspect-4/3 w-full overflow-hidden rounded-xl border bg-muted'

interface ListingCardPhotoProps {
  photo: ListingImage | undefined
  reserveSpace: boolean
}

export function ListingCardPhoto({ photo, reserveSpace }: ListingCardPhotoProps) {
  if (photo !== undefined) {
    return (
      <div className={FRAME_CLASS}>
        <img
          src={photo.url}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-300 ease-out group-hover/card:scale-[1.04]"
        />
      </div>
    )
  }
  if (!reserveSpace) {
    return null
  }
  return (
    <div
      aria-hidden="true"
      className={`${FRAME_CLASS} flex flex-col items-center justify-center gap-1 text-sm text-muted-foreground`}
    >
      <ImageOffIcon className="size-5" />
      No photo
    </div>
  )
}
