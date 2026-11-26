import {
  detectImageFormat,
  ImageFormat,
  ListingStatus,
  MAX_IMAGE_BYTES,
  MAX_IMAGES_PER_LISTING,
  MIN_IMAGE_LONG_EDGE,
  meetsMinimumImageSize,
  readImageDimensions,
} from '@auctionhouse/domain'
import { deleteApi, ignoreBody, uploadApi } from './api-client'
import {
  API_ERROR,
  type ApiFailure,
  type ApiMessages,
  describeApiFailure,
} from '@auctionhouse/api-client'
import { API_PATH } from '@auctionhouse/api-client'
import { readListingImageBody } from '@auctionhouse/api-client'
import type { ListingImage } from '@auctionhouse/api-client'

const BYTES_PER_MB = 1024 * 1024
const MAX_IMAGE_MB = MAX_IMAGE_BYTES / BYTES_PER_MB
const PATH_SEPARATOR = '/'

const PHOTO_EDITABLE_STATUSES: readonly ListingStatus[] = [
  ListingStatus.Draft,
  ListingStatus.Active,
]

export const PHOTO_ACCEPT = Object.values(ImageFormat)
  .map((format) => format.contentType)
  .join(',')

export const PHOTO_RULES = `JPEG, PNG or WebP, up to ${MAX_IMAGE_MB} MB each and at least ${MIN_IMAGE_LONG_EDGE} pixels on the longer side. A listing can have up to ${MAX_IMAGES_PER_LISTING} photos.`

export const PHOTO_MESSAGE = {
  tooLarge: `Too large. Photos can be up to ${MAX_IMAGE_MB} MB each.`,
  tooSmall: `Too small. Photos need at least ${MIN_IMAGE_LONG_EDGE} pixels on the longer side.`,
  unsupported: 'Not a JPEG, PNG or WebP image, so it cannot be used.',
  unreadable: 'Your browser could not read this file. Choose it again.',
  limitReached: `Not added. A listing can have up to ${MAX_IMAGES_PER_LISTING} photos, and this one is full. Remove a photo to add another.`,
  skipped: 'Not uploaded, because an earlier photo failed. Add it again.',
} as const

const UPLOAD_MESSAGES: ApiMessages = {
  [API_ERROR.imageTooLarge]: PHOTO_MESSAGE.tooLarge,
  [API_ERROR.imageTooSmall]: PHOTO_MESSAGE.tooSmall,
  [API_ERROR.imageTypeUnsupported]: PHOTO_MESSAGE.unsupported,
  [API_ERROR.tooManyImages]: PHOTO_MESSAGE.limitReached,
  [API_ERROR.listingNotFound]:
    'Photos can no longer be added to this listing. Reload the page to see its current status.',
  [API_ERROR.notSignedIn]: 'You are signed out. Sign in again, then add it.',
}

const UPLOAD_FALLBACK = 'Could not be uploaded. Try again in a moment.'

const FILE_FAILURE_CODES: readonly string[] = [
  API_ERROR.imageTooLarge,
  API_ERROR.imageTooSmall,
  API_ERROR.imageTypeUnsupported,
  API_ERROR.tooManyImages,
]

const REMOVE_MESSAGES: ApiMessages = {
  [API_ERROR.imageNotFound]:
    'That photo is no longer on this listing. Reload the page to see its current photos.',
  [API_ERROR.listingNotFound]:
    'Photos can no longer be removed from this listing. Reload the page to see its current status.',
}
const REMOVE_FALLBACK =
  'The photo could not be removed. Try again in a moment.'

export type PhotoCheck =
  | { ok: true; format: ImageFormat }
  | { ok: false; message: string }

function rejected(message: string): PhotoCheck {
  return { ok: false, message }
}

export function canEditPhotos(status: ListingStatus): boolean {
  return PHOTO_EDITABLE_STATUSES.includes(status)
}

export function isPhotoLimitReached(count: number): boolean {
  return count >= MAX_IMAGES_PER_LISTING
}

export async function checkPhotoFile(file: File): Promise<PhotoCheck> {
  if (file.size > MAX_IMAGE_BYTES) {
    return rejected(PHOTO_MESSAGE.tooLarge)
  }
  try {
    const bytes = new Uint8Array(await file.arrayBuffer())
    const format = detectImageFormat(bytes)
    if (format === undefined) {
      return rejected(PHOTO_MESSAGE.unsupported)
    }
    const dimensions = readImageDimensions(bytes, format)
    return dimensions !== undefined && !meetsMinimumImageSize(dimensions)
      ? rejected(PHOTO_MESSAGE.tooSmall)
      : { ok: true, format }
  } catch {
    return rejected(PHOTO_MESSAGE.unreadable)
  }
}

export function uploadPhoto(listingId: string, file: File, format: ImageFormat) {
  return uploadApi(
    API_PATH.listingImages(listingId),
    file,
    format.contentType,
    readListingImageBody,
  )
}

export function removePhoto(listingId: string, photo: ListingImage) {
  const file = photo.url.slice(photo.url.lastIndexOf(PATH_SEPARATOR) + 1)
  return deleteApi(API_PATH.listingImage(listingId, file), ignoreBody)
}

export function isPhotoLimitFailure(failure: ApiFailure): boolean {
  return failure.code === API_ERROR.tooManyImages
}

export function isFileFailure(failure: ApiFailure): boolean {
  return failure.code !== null && FILE_FAILURE_CODES.includes(failure.code)
}

export function describeUploadFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, UPLOAD_MESSAGES, UPLOAD_FALLBACK)
}

export function describeRemoveFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, REMOVE_MESSAGES, REMOVE_FALLBACK)
}

export function chosenPhotoAlt(fileName: string, index: number): string {
  return `Chosen photo ${index + 1}: ${fileName}`
}

export function photoAlt(title: string, index: number): string {
  return `Photo ${index + 1} of ${title}`
}

export function describeUploadOutcome(added: number, failed: number): string {
  const addedText = added === 1 ? '1 photo added.' : `${added} photos added.`
  if (failed === 0) {
    return addedText
  }
  const failedText =
    failed === 1
      ? '1 photo was not added. The reason is listed above.'
      : `${failed} photos were not added. The reasons are listed above.`
  return added === 0 ? failedText : `${addedText} ${failedText}`
}
