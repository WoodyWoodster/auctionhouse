import {
  IMAGE_VARIANT_WIDTHS,
  type ImageVariantWidth,
  imageVariantPath,
} from '@auctionhouse/domain'

const DEFAULT_VARIANT_WIDTH: ImageVariantWidth = 640

export interface ImageSource {
  url: string
  width: number | null
  height: number | null
}

export type ImageSlotWidth =
  | `${number}px`
  | `${number}vw`
  | `calc(${string})`

export interface ImageSlot {
  minViewportWidth: number
  width: ImageSlotWidth
}

export interface ImageLayout {
  slots?: readonly ImageSlot[]
  fallback: ImageSlotWidth
}

export interface ResponsiveImage {
  src: string
  srcSet: string
  sizes: string
  width: number | undefined
  height: number | undefined
}

interface SrcSetCandidate {
  variant: ImageVariantWidth
  renderedWidth: number
}

function srcSetCandidates(intrinsicWidth: number | null): SrcSetCandidate[] {
  if (intrinsicWidth === null) {
    return IMAGE_VARIANT_WIDTHS.map((variant) => ({
      variant,
      renderedWidth: variant,
    }))
  }
  const downscaled = IMAGE_VARIANT_WIDTHS.filter(
    (variant) => variant <= intrinsicWidth,
  ).map((variant) => ({ variant, renderedWidth: variant }))
  const fullSize = IMAGE_VARIANT_WIDTHS.find(
    (variant) => variant > intrinsicWidth,
  )
  const coversIntrinsicWidth = downscaled.some(
    (candidate) => candidate.renderedWidth === intrinsicWidth,
  )
  return fullSize === undefined || coversIntrinsicWidth
    ? downscaled
    : [...downscaled, { variant: fullSize, renderedWidth: intrinsicWidth }]
}

export function imageSrcSet(image: Pick<ImageSource, 'url' | 'width'>): string {
  return srcSetCandidates(image.width)
    .map(
      ({ variant, renderedWidth }) =>
        `${imageVariantPath(image.url, variant)} ${renderedWidth}w`,
    )
    .join(', ')
}

export function imageSizes(layout: ImageLayout): string {
  const widestFirst = [...(layout.slots ?? [])].sort(
    (a, b) => b.minViewportWidth - a.minViewportWidth,
  )
  return [
    ...widestFirst.map(
      (slot) => `(min-width: ${slot.minViewportWidth}px) ${slot.width}`,
    ),
    layout.fallback,
  ].join(', ')
}

export function imageVariantWidthFor(
  cssPixels: number,
  devicePixelRatio: number,
): ImageVariantWidth {
  const needed = cssPixels * devicePixelRatio
  return IMAGE_VARIANT_WIDTHS.reduceRight((smallestSufficient, variant) =>
    variant >= needed ? variant : smallestSufficient,
  )
}

export function responsiveImage(
  image: ImageSource,
  layout: ImageLayout,
): ResponsiveImage {
  return {
    src: imageVariantPath(image.url, DEFAULT_VARIANT_WIDTH),
    srcSet: imageSrcSet(image),
    sizes: imageSizes(layout),
    width: image.width ?? undefined,
    height: image.height ?? undefined,
  }
}

const SQUARE = 1

export interface AspectRatioLimits {
  tallest: number
  widest: number
}

function recordedAspectRatios(
  images: readonly Pick<ImageSource, 'width' | 'height'>[],
): number[] | null {
  const ratios: number[] = []
  for (const { width, height } of images) {
    if (width === null || height === null || width <= 0 || height <= 0) {
      return null
    }
    ratios.push(width / height)
  }
  return ratios
}

export function galleryAspectRatio(
  images: readonly Pick<ImageSource, 'width' | 'height'>[],
  limits: AspectRatioLimits,
): number {
  const ratios = recordedAspectRatios(images)
  if (ratios === null || ratios.length === 0) {
    return SQUARE
  }
  if (ratios.every((ratio) => ratio >= SQUARE)) {
    return Math.min(...ratios, limits.widest)
  }
  if (ratios.every((ratio) => ratio <= SQUARE)) {
    return Math.max(...ratios, limits.tallest)
  }
  return SQUARE
}
