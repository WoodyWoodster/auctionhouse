import { describe, expect, it } from 'vitest'
import {
  galleryAspectRatio,
  imageSizes,
  imageSrcSet,
  imageVariantWidthFor,
  responsiveImage,
} from './images'
import { readListingImageBody } from './read'

const PHOTO_URL = '/api/images/listing-1/photo.jpg'
const variant = (width: number) => `/api/images/listing-1/${width}/photo.jpg`

describe('imageSrcSet', () => {
  it('offers every variant of a photo wider than the largest one', () => {
    expect(imageSrcSet({ url: PHOTO_URL, width: 4032 })).toBe(
      `${variant(160)} 160w, ${variant(320)} 320w, ${variant(640)} 640w, ${variant(1280)} 1280w`,
    )
  })

  it('describes the variant above a narrower photo by the width it really has', () => {
    expect(imageSrcSet({ url: PHOTO_URL, width: 900 })).toBe(
      `${variant(160)} 160w, ${variant(320)} 320w, ${variant(640)} 640w, ${variant(1280)} 900w`,
    )
  })

  it('stops at a variant that matches the photo exactly', () => {
    expect(imageSrcSet({ url: PHOTO_URL, width: 640 })).toBe(
      `${variant(160)} 160w, ${variant(320)} 320w, ${variant(640)} 640w`,
    )
  })

  it('offers every variant when the photo was stored before sizes were recorded', () => {
    expect(imageSrcSet({ url: PHOTO_URL, width: null })).toBe(
      `${variant(160)} 160w, ${variant(320)} 320w, ${variant(640)} 640w, ${variant(1280)} 1280w`,
    )
  })
})

describe('imageSizes', () => {
  it('lists slots from the widest viewport down, ending with the fallback', () => {
    const sizes = imageSizes({
      slots: [
        { minViewportWidth: 640, width: '33vw' },
        { minViewportWidth: 1024, width: '25vw' },
      ],
      fallback: '50vw',
    })
    expect(sizes).toBe(
      '(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw',
    )
  })

  it('is just the fallback for an image drawn at one size everywhere', () => {
    expect(imageSizes({ fallback: '56px' })).toBe('56px')
  })

  it('passes a calculated width through for a column that is a share of the viewport less its gutters', () => {
    const sizes = imageSizes({
      slots: [{ minViewportWidth: 640, width: 'calc((100vw - 88px) / 3)' }],
      fallback: 'calc((100vw - 44px) / 2)',
    })
    expect(sizes).toBe(
      '(min-width: 640px) calc((100vw - 88px) / 3), calc((100vw - 44px) / 2)',
    )
  })
})

describe('imageVariantWidthFor', () => {
  it('picks the smallest variant that fills the space on the device', () => {
    expect(imageVariantWidthFor(56, 2)).toBe(160)
    expect(imageVariantWidthFor(160, 1)).toBe(160)
    expect(imageVariantWidthFor(160, 3)).toBe(640)
    expect(imageVariantWidthFor(390, 3)).toBe(1280)
  })

  it('settles for the largest variant when nothing is big enough', () => {
    expect(imageVariantWidthFor(1440, 2)).toBe(1280)
  })
})

describe('responsiveImage', () => {
  it('gives an img everything it needs to reserve space and choose a file', () => {
    const image = { url: PHOTO_URL, width: 1600, height: 1200 }
    expect(responsiveImage(image, { fallback: '100vw' })).toEqual({
      src: variant(640),
      srcSet: imageSrcSet(image),
      sizes: '100vw',
      width: 1600,
      height: 1200,
    })
  })

  it('leaves width and height out for a photo with no recorded size', () => {
    const props = responsiveImage(
      { url: PHOTO_URL, width: null, height: null },
      { fallback: '100vw' },
    )
    expect(props.width).toBeUndefined()
    expect(props.height).toBeUndefined()
  })
})

describe('reading photos from API responses', () => {
  it('reads a photo with its recorded size', () => {
    const body = {
      image: { url: PHOTO_URL, position: 0, width: 1600, height: 1200 },
    }
    expect(readListingImageBody(body)).toEqual({
      url: PHOTO_URL,
      position: 0,
      width: 1600,
      height: 1200,
    })
  })

  it('reads an older photo that has no recorded size', () => {
    const body = {
      image: { url: PHOTO_URL, position: 2, width: null, height: null },
    }
    expect(readListingImageBody(body)).toMatchObject({
      width: null,
      height: null,
    })
  })

  it('refuses a photo whose size is not a whole number', () => {
    const body = {
      image: { url: PHOTO_URL, position: 0, width: '1600', height: 1200 },
    }
    expect(() => readListingImageBody(body)).toThrow()
  })
})

describe('galleryAspectRatio', () => {
  const limits = { tallest: 4 / 5, widest: 3 / 2 }
  const landscape = { width: 1200, height: 900 }
  const panorama = { width: 3000, height: 1000 }
  const portrait = { width: 900, height: 1000 }
  const tower = { width: 1000, height: 3000 }
  const unmeasured = { width: null, height: null }

  it('takes the shape of a single photo', () => {
    expect(galleryAspectRatio([landscape], limits)).toBeCloseTo(4 / 3)
    expect(galleryAspectRatio([portrait], limits)).toBeCloseTo(9 / 10)
  })

  it('stops at the limits for very wide and very tall photos', () => {
    expect(galleryAspectRatio([panorama], limits)).toBe(limits.widest)
    expect(galleryAspectRatio([tower], limits)).toBe(limits.tallest)
  })

  it('takes the shape nearest to square when every photo leans the same way', () => {
    expect(galleryAspectRatio([panorama, landscape], limits)).toBeCloseTo(4 / 3)
    expect(galleryAspectRatio([tower, portrait], limits)).toBeCloseTo(9 / 10)
  })

  it('stays square when photos lean different ways', () => {
    expect(galleryAspectRatio([landscape, portrait], limits)).toBe(1)
  })

  it('stays square when any photo was stored before sizes were recorded', () => {
    expect(galleryAspectRatio([landscape, unmeasured], limits)).toBe(1)
    expect(galleryAspectRatio([], limits)).toBe(1)
  })
})
