import {
  type ImageLayout,
  type ImageSource,
  type ResponsiveImage,
  responsiveImage,
} from '@auctionhouse/api-client'

export type DisplayImage = Pick<ResponsiveImage, 'src'> &
  Partial<Omit<ResponsiveImage, 'src'>>

export const IMAGE_PRIORITY = {
  lazy: 'lazy',
  eager: 'eager',
  high: 'high',
} as const
export type ImagePriority = (typeof IMAGE_PRIORITY)[keyof typeof IMAGE_PRIORITY]

interface LoadingAttributes {
  loading: 'lazy' | 'eager'
  fetchPriority: 'auto' | 'high'
}

export const LOADING_ATTRIBUTES: Record<ImagePriority, LoadingAttributes> = {
  [IMAGE_PRIORITY.lazy]: { loading: 'lazy', fetchPriority: 'auto' },
  [IMAGE_PRIORITY.eager]: { loading: 'eager', fetchPriority: 'auto' },
  [IMAGE_PRIORITY.high]: { loading: 'eager', fetchPriority: 'high' },
}

const VIEWPORT = { sm: 640, md: 768, lg: 1024, xl: 1280 } as const

// Each width is the space the photo is drawn in, worked out from the page
// container (max 1280px, with 16, 24 then 32px gutters) and the grid or fixed
// size of the component named. They change only when that layout does.
export const PHOTO_LAYOUT = {
  card: {
    slots: [
      { minViewportWidth: VIEWPORT.xl, width: '228px' },
      { minViewportWidth: VIEWPORT.lg, width: 'calc((100vw - 124px) / 4)' },
      { minViewportWidth: VIEWPORT.sm, width: 'calc((100vw - 88px) / 3)' },
    ],
    fallback: 'calc((100vw - 44px) / 2)',
  },
  cardBesideFilters: {
    slots: [
      { minViewportWidth: VIEWPORT.xl, width: '215px' },
      { minViewportWidth: VIEWPORT.lg, width: 'calc((100vw - 400px) / 3)' },
      { minViewportWidth: VIEWPORT.sm, width: 'calc((100vw - 88px) / 3)' },
    ],
    fallback: 'calc((100vw - 44px) / 2)',
  },
  cardRail: {
    slots: [
      { minViewportWidth: VIEWPORT.xl, width: '228px' },
      { minViewportWidth: VIEWPORT.lg, width: 'calc((100vw - 144px) / 5)' },
      { minViewportWidth: VIEWPORT.sm, width: '192px' },
    ],
    fallback: '160px',
  },
  galleryStage: {
    slots: [
      { minViewportWidth: VIEWPORT.xl, width: '672px' },
      { minViewportWidth: VIEWPORT.lg, width: 'calc((100vw - 112px) * 7 / 12)' },
      { minViewportWidth: VIEWPORT.md, width: 'calc((100vw - 80px) * 7 / 12)' },
    ],
    fallback: '100vw',
  },
  galleryStageBesideThumbnails: {
    slots: [
      { minViewportWidth: VIEWPORT.xl, width: '588px' },
      {
        minViewportWidth: VIEWPORT.lg,
        width: 'calc((100vw - 112px) * 7 / 12 - 76px)',
      },
      {
        minViewportWidth: VIEWPORT.md,
        width: 'calc((100vw - 80px) * 7 / 12 - 76px)',
      },
    ],
    fallback: '100vw',
  },
  galleryThumbnail: {
    slots: [
      { minViewportWidth: VIEWPORT.xl, width: '72px' },
      { minViewportWidth: VIEWPORT.md, width: '64px' },
    ],
    fallback: '56px',
  },
  cartRow: { fallback: '64px' },
  cartPreview: { fallback: '40px' },
  threadHeader: { fallback: '40px' },
  sellerRow: { fallback: '48px' },
  sellerPhotoGrid: {
    slots: [{ minViewportWidth: VIEWPORT.xl, width: '96px' }],
    fallback: '160px',
  },
} as const satisfies Record<string, ImageLayout>

export function displayImage(
  photo: ImageSource | null | undefined,
  layout: ImageLayout,
): DisplayImage | undefined {
  return photo === null || photo === undefined
    ? undefined
    : responsiveImage(photo, layout)
}
