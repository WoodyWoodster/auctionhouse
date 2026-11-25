import type { ListingImage } from '@auctionhouse/api-client'

const FRAME_CLASS = 'aspect-4/3 w-full border-b bg-muted'

interface ListingCardPhotoProps {
  photo: ListingImage | undefined
  reserveSpace: boolean
}

export function ListingCardPhoto({ photo, reserveSpace }: ListingCardPhotoProps) {
  if (photo !== undefined) {
    return (
      <img
        src={photo.url}
        alt=""
        loading="lazy"
        decoding="async"
        className={`${FRAME_CLASS} object-cover`}
      />
    )
  }
  if (!reserveSpace) {
    return null
  }
  return (
    <div
      aria-hidden="true"
      className={`${FRAME_CLASS} flex items-center justify-center text-sm text-muted-foreground`}
    >
      No photo
    </div>
  )
}
