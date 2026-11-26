import type { ImageLayout, ListingImage } from '@auctionhouse/api-client'
import { Thumbnail } from '#/components/common/Thumbnail'
import {
  displayImage,
  type ImagePriority,
} from '#/lib/marketplace/photo-display'

interface ListingCardPhotoProps {
  photo: ListingImage | undefined
  layout: ImageLayout
  priority: ImagePriority
}

export function ListingCardPhoto({
  photo,
  layout,
  priority,
}: ListingCardPhotoProps) {
  return <Thumbnail image={displayImage(photo, layout)} priority={priority} />
}
