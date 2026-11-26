import { imageVariantWidthFor } from '@auctionhouse/api-client'
import { type ImageVariantWidth, imageVariantPath } from '@auctionhouse/domain'
import { absoluteUrl } from './config'

const UNMEASURED_VARIANT_WIDTH: ImageVariantWidth = 640

export function photoUrl(
  path: string,
  layoutWidth: number | undefined,
  pixelRatio: number,
): string {
  const width =
    layoutWidth === undefined
      ? UNMEASURED_VARIANT_WIDTH
      : imageVariantWidthFor(layoutWidth, pixelRatio)
  return absoluteUrl(imageVariantPath(path, width))
}
