import { MAX_IMAGES_PER_LISTING } from '@auctionhouse/domain'
import { FieldLegend, FieldSet } from '#/components/ui/field'
import { useFocusRequest } from '#/lib/forms/use-focus-request'
import { chosenPhotoAlt, isPhotoLimitReached } from '#/lib/marketplace/photos'
import type {
  ChosenPhoto,
  PhotoPicker,
} from '#/lib/marketplace/use-photo-picker'
import { ADD_PHOTOS_SIZE, AddPhotosControl } from './AddPhotosControl'
import { PHOTO_GRID_CLASS, PhotoThumbnail } from './PhotoThumbnail'
import { PhotoUploadList } from './PhotoUploadList'

const NEW_LISTING_TARGET = 'this new listing'

function needed(minPhotos: number): string {
  return minPhotos <= 1
    ? 'At least 1 is needed to publish.'
    : `At least ${minPhotos} are needed to publish.`
}

function legendFor(count: number, minPhotos: number): string {
  const added =
    count === 0
      ? 'No photos added yet.'
      : `${count} of ${MAX_IMAGES_PER_LISTING} photos added.`
  return count >= Math.max(minPhotos, 1) ? added : `${added} ${needed(minPhotos)}`
}

interface NewListingPhotosProps {
  picker: PhotoPicker
  disabled: boolean
  minPhotos: number
}

export function NewListingPhotos({
  picker,
  disabled,
  minPhotos,
}: NewListingPhotosProps) {
  const addInput = useFocusRequest<HTMLInputElement>()
  const hasPhotos = picker.chosen.length > 0

  function remove(photo: ChosenPhoto) {
    picker.remove(photo)
    addInput.requestFocus()
  }

  return (
    <FieldSet className="@container gap-3">
      <FieldLegend
        variant="label"
        className="mb-2 font-normal text-muted-foreground tabular-nums"
      >
        <span className="sr-only">Photos. </span>
        {legendFor(picker.chosen.length, minPhotos)}
      </FieldLegend>
      {hasPhotos ? (
        <ul className={PHOTO_GRID_CLASS}>
          {picker.chosen.map((photo, index) => (
            <PhotoThumbnail
              key={photo.id}
              image={{ src: photo.previewUrl }}
              alt={chosenPhotoAlt(photo.file.name, index)}
              isCover={index === 0}
              removal={{ isRemoving: false, disabled, onRemove: () => remove(photo) }}
            />
          ))}
        </ul>
      ) : null}
      <AddPhotosControl
        target={NEW_LISTING_TARGET}
        isUploading={picker.isUploading}
        disabled={disabled || isPhotoLimitReached(picker.chosen.length)}
        inputRef={addInput.targetRef}
        onFiles={picker.choose}
        size={hasPhotos ? ADD_PHOTOS_SIZE.bar : ADD_PHOTOS_SIZE.zone}
      />
      <PhotoUploadList uploads={picker.uploads} />
    </FieldSet>
  )
}
