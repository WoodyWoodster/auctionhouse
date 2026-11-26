import { Thumbnail } from '#/components/common/Thumbnail'
import type { ListingImage } from '@auctionhouse/api-client'

export function ListingCardPhoto({ photo }: { photo: ListingImage | undefined }) {
  return <Thumbnail src={photo?.url} />
}
