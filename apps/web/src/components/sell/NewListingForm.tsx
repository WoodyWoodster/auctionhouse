import { Currency, ListingCondition } from '@auctionhouse/domain'
import { useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { ChoiceField } from '#/components/forms/ChoiceField'
import { FormAlert } from '#/components/forms/FormAlert'
import { TextAreaField } from '#/components/forms/TextAreaField'
import { TextField } from '#/components/forms/TextField'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { useForm } from '#/lib/forms/use-form'
import { API_MESSAGE } from '#/lib/marketplace/api-errors'
import { CONDITION_LABEL } from '#/lib/marketplace/labels'
import { LISTING_LIMITS } from '#/lib/marketplace/limits'
import {
  createListing,
  describeListingFailure,
  type NewListing,
} from '#/lib/marketplace/selling'
import {
  alwaysValid,
  priceValidator,
  shippingValidator,
  validateDescription,
  validateQuantity,
  validateTitle,
} from '#/lib/marketplace/validation'
import { describeUploadOutcome } from '#/lib/marketplace/photos'
import { usePhotoPicker } from '#/lib/marketplace/use-photo-picker'
import type { PhotoFailure } from '#/lib/marketplace/use-photo-uploads'
import { parseDollars } from '#/lib/money'
import { NewListingPhotos } from './NewListingPhotos'
import { PhotoFailureAlert } from './PhotoFailureAlert'

const LISTING_CURRENCY = Currency.USD
const AMOUNT_HINT = 'US dollars, like 24 or 24.50.'
const DRAFT_SAVED = 'Draft saved. It is in your listings, ready to publish.'
const NO_PHOTO_FAILURES: readonly PhotoFailure[] = []

const CONDITION_CHOICES = Object.values(ListingCondition).map((value) => ({
  value,
  label: CONDITION_LABEL[value],
}))

const INITIAL_VALUES = {
  title: '',
  description: '',
  condition: ListingCondition.New,
  price: '',
  shipping: '0',
  quantity: '1',
}

const VALIDATORS = {
  title: validateTitle,
  description: validateDescription,
  condition: alwaysValid,
  price: priceValidator(LISTING_CURRENCY),
  shipping: shippingValidator(LISTING_CURRENCY),
  quantity: validateQuantity,
}

function conditionFrom(value: string): ListingCondition {
  return (
    Object.values(ListingCondition).find((condition) => condition === value) ??
    ListingCondition.New
  )
}

function toNewListing(
  values: Record<keyof typeof INITIAL_VALUES, string>,
): NewListing | null {
  const priceMinorUnits = parseDollars(values.price)
  const shippingMinorUnits = parseDollars(values.shipping)
  if (priceMinorUnits === null || shippingMinorUnits === null) {
    return null
  }
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    condition: conditionFrom(values.condition),
    priceMinorUnits,
    shippingMinorUnits,
    quantity: Number(values.quantity.trim()),
  }
}

export function NewListingForm() {
  const router = useRouter()
  const [savedNotice, setSavedNotice] = useState<string | null>(null)
  const [photoFailures, setPhotoFailures] = useState(NO_PHOTO_FAILURES)
  const picker = usePhotoPicker()
  const form = useForm({
    initialValues: INITIAL_VALUES,
    validators: VALIDATORS,
    submit: async (values) => {
      setSavedNotice(null)
      setPhotoFailures(NO_PHOTO_FAILURES)
      const listing = toNewListing(values)
      if (listing === null) {
        return API_MESSAGE.invalid
      }
      const result = await createListing(listing)
      if (!result.ok) {
        return describeListingFailure(result.failure)
      }
      if (picker.chosen.length === 0) {
        setSavedNotice(DRAFT_SAVED)
        return null
      }
      const report = await picker.uploadTo(result.value)
      setPhotoFailures(report.failures)
      setSavedNotice(
        report.failures.length === 0
          ? `${DRAFT_SAVED} ${describeUploadOutcome(report.added, 0)}`
          : null,
      )
      return null
    },
    onSuccess: () => router.invalidate(),
  })

  return (
    <section aria-labelledby="new-listing-heading" className="max-w-xl lg:max-w-none">
      <h2
        id="new-listing-heading"
        className="font-display text-2xl font-bold tracking-tight"
      >
        New listing
      </h2>
      <p className="mt-2 text-muted-foreground">
        A new listing is saved as a draft. Buyers see it after you publish it.
      </p>
      <form
        noValidate
        onSubmit={form.handleSubmit}
        aria-busy={form.isSubmitting}
        className="mt-6"
      >
        <FieldGroup>
          <FormAlert message={form.formError} />
          <TextField
            label="Title"
            name="title"
            type="text"
            autoComplete="off"
            value={form.values.title}
            onChange={(value) => form.setValue('title', value)}
            disabled={form.isSubmitting}
            error={form.errors.title}
          />
          <TextAreaField
            label="Description"
            name="description"
            value={form.values.description}
            onChange={(value) => form.setValue('description', value)}
            disabled={form.isSubmitting}
            error={form.errors.description}
            maxLength={LISTING_LIMITS.descriptionMaxLength}
          />
          <NewListingPhotos picker={picker} disabled={form.isSubmitting} />
          <ChoiceField
            legend="Condition"
            name="condition"
            choices={CONDITION_CHOICES}
            value={form.values.condition}
            onChange={(value) => form.setValue('condition', value)}
            disabled={form.isSubmitting}
          />
          <div className="grid gap-5 sm:grid-cols-3">
            <TextField
              label="Price"
              name="price"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={form.values.price}
              onChange={(value) => form.setValue('price', value)}
              disabled={form.isSubmitting}
              error={form.errors.price}
              hint={AMOUNT_HINT}
            />
            <TextField
              label="Shipping"
              name="shipping"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={form.values.shipping}
              onChange={(value) => form.setValue('shipping', value)}
              disabled={form.isSubmitting}
              error={form.errors.shipping}
              hint="Enter 0 for free shipping."
            />
            <TextField
              label="Quantity"
              name="quantity"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={form.values.quantity}
              onChange={(value) => form.setValue('quantity', value)}
              disabled={form.isSubmitting}
              error={form.errors.quantity}
            />
          </div>
          <Button
            type="submit"
            size="lg"
            disabled={form.isSubmitting}
            className="h-11 w-full sm:w-fit sm:px-6"
          >
            {picker.isUploading
              ? 'Uploading photos…'
              : form.isSubmitting
                ? 'Saving draft…'
                : 'Save draft'}
          </Button>
          <PhotoFailureAlert failures={photoFailures} />
          <p role="status" className="text-sm empty:hidden">
            {savedNotice}
          </p>
        </FieldGroup>
      </form>
    </section>
  )
}
