import { FieldLegend, FieldSet } from '#/components/ui/field'
import { useFocusRequest } from '#/lib/forms/use-focus-request'
import { chosenPhotoAlt, isPhotoLimitReached } from '#/lib/marketplace/photos'
import type {
  ChosenPhoto,
  PhotoPicker,
} from '#/lib/marketplace/use-photo-picker'
import { AddPhotosControl } from './AddPhotosControl'
import { PhotoThumbnail } from './PhotoThumbnail'
import { PhotoUploadList } from './PhotoUploadList'

const NEW_LISTING_TARGET = 'this new listing'

function legendFor(minPhotos: number): string {
  if (minPhotos < 1) {
    return 'Photos (at least one is needed to publish)'
  }
  return minPhotos === 1
    ? 'Photos (at least 1 needed to publish)'
    : `Photos (at least ${minPhotos} needed to publish)`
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

  function remove(photo: ChosenPhoto) {
    picker.remove(photo)
    addInput.requestFocus()
  }

  return (
    <FieldSet className="gap-3">
      <FieldLegend variant="label">{legendFor(minPhotos)}</FieldLegend>
      {picker.chosen.length > 0 ? (
        <ul className="flex flex-wrap gap-3">
          {picker.chosen.map((photo, index) => (
            <PhotoThumbnail
              key={photo.id}
              src={photo.previewUrl}
              alt={chosenPhotoAlt(photo.file.name, index)}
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
      />
      <PhotoUploadList uploads={picker.uploads} />
    </FieldSet>
  )
}
