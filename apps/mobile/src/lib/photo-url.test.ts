import { describe, expect, it } from 'vitest'
import { API_BASE_URL } from './config'
import { photoUrl } from './photo-url'

const PHOTO_PATH = '/api/images/listing-1/photo.jpg'
const variant = (width: number) =>
  `${API_BASE_URL}/api/images/listing-1/${width}/photo.jpg`

describe('photoUrl', () => {
  it('asks for the smallest resized photo that fills the space on this screen', () => {
    expect(photoUrl(PHOTO_PATH, 40, 3)).toBe(variant(160))
    expect(photoUrl(PHOTO_PATH, 64, 3)).toBe(variant(320))
    expect(photoUrl(PHOTO_PATH, 390, 3)).toBe(variant(1280))
  })

  it('asks for a mid-sized photo when the space has not been measured', () => {
    expect(photoUrl(PHOTO_PATH, undefined, 3)).toBe(variant(640))
  })
})
