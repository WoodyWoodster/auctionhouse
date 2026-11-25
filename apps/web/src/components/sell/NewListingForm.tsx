import { Currency } from '@auctionhouse/domain'
import { useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { CheckboxField } from '#/components/forms/CheckboxField'
import { FormAlert } from '#/components/forms/FormAlert'
import { FormSection } from '#/components/forms/FormSection'
import { TextAreaField } from '#/components/forms/TextAreaField'
import { TextField } from '#/components/forms/TextField'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { CARD_CLASS, SECTION_TITLE_CLASS, TEXT_LINK_CLASS } from '#/lib/layout'
import { SELL_ANCHOR } from '#/lib/marketplace/seller-setup'
import { cn } from '#/lib/utils'
import { useForm } from '#/lib/forms/use-form'
import { API_ERROR, API_MESSAGE } from '@auctionhouse/api-client'
import { LISTING_LIMITS } from '@auctionhouse/api-client'
import { describeUploadOutcome } from '#/lib/marketplace/photos'
import { readAttributeProblems } from '@auctionhouse/api-client'
import {
  createListing,
  createShippingProfile,
  describeListingFailure,
  describeShippingProfileFailure,
  type ListingShipping,
} from '#/lib/marketplace/selling'
import type { Catalogue, ShippingProfile } from '@auctionhouse/api-client'
import {
  CLASSIFICATION_FIELD,
  useListingClassification,
} from '#/lib/marketplace/use-listing-classification'
import { usePhotoPicker } from '#/lib/marketplace/use-photo-picker'
import type { PhotoFailure } from '#/lib/marketplace/use-photo-uploads'
import {
  alwaysValid,
  priceValidator,
  shippingValidator,
  validateDescription,
  validateOptionalShippingProfileName,
  validateQuantity,
  validateTitle,
} from '#/lib/marketplace/validation'
import { parseDollars } from '@auctionhouse/api-client'
import { AttributeFields } from './AttributeFields'
import { ClassificationFields } from './ClassificationFields'
import { NewListingPhotos } from './NewListingPhotos'
import { PhotoFailureAlert } from './PhotoFailureAlert'
import {
  ONE_OFF_SHIPPING,
  SHIPPING_FIELD,
  ShippingFields,
} from './ShippingFields'

const LISTING_CURRENCY = Currency.USD
const AMOUNT_HINT = 'US dollars, like 24 or 24.50.'
const DRAFT_SAVED = 'Draft saved. It is in your listings, ready to publish.'
const TITLE_HINT =
  'Say what it is in the words a buyer would search for: maker, model, colour or size.'
const DESCRIPTION_HINT =
  'Cover condition, measurements, what is included and any flaws. Honest detail means fewer questions and fewer returns.'
const QUANTITY_HINT = 'How many identical items you have.'
const NO_PHOTO_FAILURES: readonly PhotoFailure[] = []
const NO_SAVED_PROFILES: readonly ShippingProfile[] = []

const INITIAL_VALUES = {
  title: '',
  description: '',
  price: '',
  [SHIPPING_FIELD.profile]: ONE_OFF_SHIPPING,
  [SHIPPING_FIELD.price]: '0',
  [SHIPPING_FIELD.profileName]: '',
  quantity: '1',
}
type Values = Record<keyof typeof INITIAL_VALUES, string>

const validateShipping = shippingValidator(LISTING_CURRENCY)

function isOneOff(values: Values): boolean {
  return values[SHIPPING_FIELD.profile] === ONE_OFF_SHIPPING
}

const VALIDATORS = {
  title: validateTitle,
  description: validateDescription,
  price: priceValidator(LISTING_CURRENCY),
  [SHIPPING_FIELD.profile]: alwaysValid,
  [SHIPPING_FIELD.price]: (value: string, values: Values) =>
    isOneOff(values) ? validateShipping(value) : null,
  [SHIPPING_FIELD.profileName]: (value: string, values: Values) =>
    isOneOff(values) ? validateOptionalShippingProfileName(value) : null,
  quantity: validateQuantity,
}

interface NewListingFormProps {
  catalogue: Catalogue
  shippingProfiles: readonly ShippingProfile[]
  isFirst: boolean
  className?: string
}

export function NewListingForm({
  catalogue,
  shippingProfiles,
  isFirst,
  className,
}: NewListingFormProps) {
  const router = useRouter()
  const [savedNotice, setSavedNotice] = useState<string | null>(null)
  const [photoFailures, setPhotoFailures] = useState(NO_PHOTO_FAILURES)
  const [savedProfiles, setSavedProfiles] = useState(NO_SAVED_PROFILES)
  const picker = usePhotoPicker()
  const classification = useListingClassification(catalogue)
  const profiles = [
    ...shippingProfiles,
    ...savedProfiles.filter(
      (saved) => !shippingProfiles.some((profile) => profile.id === saved.id),
    ),
  ]

  async function resolveShipping(
    values: Values,
  ): Promise<ListingShipping | string> {
    if (!isOneOff(values)) {
      return { shippingProfileId: values[SHIPPING_FIELD.profile] }
    }
    const shippingMinorUnits = parseDollars(values[SHIPPING_FIELD.price])
    if (shippingMinorUnits === null) {
      return API_MESSAGE.invalid
    }
    const name = values[SHIPPING_FIELD.profileName].trim()
    if (name === '') {
      return { shippingMinorUnits }
    }
    const saved = await createShippingProfile({
      name,
      priceMinorUnits: shippingMinorUnits,
    })
    if (!saved.ok) {
      return describeShippingProfileFailure(saved.failure)
    }
    setSavedProfiles((current) => [...current, saved.value])
    form.setValue(SHIPPING_FIELD.profile, saved.value.id)
    form.setValue(SHIPPING_FIELD.profileName, '')
    return { shippingProfileId: saved.value.id }
  }

  const form = useForm({
    initialValues: INITIAL_VALUES,
    validators: VALIDATORS,
    validateExtra: classification.validate,
    submit: async (values) => {
      setSavedNotice(null)
      setPhotoFailures(NO_PHOTO_FAILURES)
      const classified = classification.toClassification()
      const priceMinorUnits = parseDollars(values.price)
      if (classified === null || priceMinorUnits === null) {
        return API_MESSAGE.invalid
      }
      const shipping = await resolveShipping(values)
      if (typeof shipping === 'string') {
        return shipping
      }
      const result = await createListing({
        ...classified,
        ...shipping,
        title: values.title.trim(),
        description: values.description.trim(),
        priceMinorUnits,
        quantity: Number(values.quantity.trim()),
      })
      if (!result.ok) {
        if (result.failure.code === API_ERROR.attributesInvalid) {
          classification.applyProblems(
            readAttributeProblems(result.failure.details),
          )
        }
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
    onSuccess: async () => {
      classification.reset()
      await router.invalidate()
    },
  })

  return (
    <section
      id={SELL_ANCHOR.newListing}
      aria-labelledby="new-listing-heading"
      className={cn(CARD_CLASS, 'scroll-mt-6 px-5 pt-5 sm:px-6 sm:pt-6', className)}
    >
      <h2 id="new-listing-heading" className={SECTION_TITLE_CLASS}>
        {isFirst ? 'Your first listing' : 'New listing'}
      </h2>
      <p className="mt-1 text-muted-foreground">
        Four short parts. It saves as a draft, and buyers see it only after you
        publish it.
      </p>
      <form
        noValidate
        onSubmit={form.handleSubmit}
        aria-busy={form.isSubmitting}
        className="mt-6 flex flex-col gap-6"
      >
        <FormSection
          step={1}
          title="What are you selling?"
          hint="This decides where buyers find it and which details they can filter by."
        >
          <FieldGroup>
            <ClassificationFields
              verticals={catalogue.verticals}
              classification={classification}
              disabled={form.isSubmitting}
            />
            <AttributeFields
              classification={classification}
              disabled={form.isSubmitting}
            />
            {classification.declaration === null ? null : (
              <CheckboxField
                label={classification.declaration}
                name={CLASSIFICATION_FIELD.declaration}
                checked={classification.selection.declarationAccepted}
                onChange={classification.setDeclarationAccepted}
                disabled={form.isSubmitting}
                error={classification.errors[CLASSIFICATION_FIELD.declaration]}
                required
              />
            )}
          </FieldGroup>
        </FormSection>
        <FormSection
          step={2}
          title="Describe it"
          hint="A clear title and an honest description do most of the selling."
        >
          <FieldGroup>
            <TextField
              label="Title"
              name="title"
              type="text"
              autoComplete="off"
              value={form.values.title}
              onChange={(value) => form.setValue('title', value)}
              disabled={form.isSubmitting}
              error={form.errors.title}
              hint={TITLE_HINT}
            />
            <TextAreaField
              label="Description"
              name="description"
              value={form.values.description}
              onChange={(value) => form.setValue('description', value)}
              disabled={form.isSubmitting}
              error={form.errors.description}
              maxLength={LISTING_LIMITS.descriptionMaxLength}
              hint={DESCRIPTION_HINT}
            />
          </FieldGroup>
        </FormSection>
        <FormSection
          step={3}
          title="Add photos"
          hint="The first photo is the one buyers see in search. Daylight and a plain background work best."
        >
          <NewListingPhotos
            picker={picker}
            disabled={form.isSubmitting}
            minPhotos={classification.vertical?.minPhotos ?? 0}
          />
        </FormSection>
        <FormSection
          step={4}
          title="Price and shipping"
          hint="Buyers see the item price and the shipping price separately before they pay."
        >
          <FieldGroup>
            <div className="grid gap-5 sm:grid-cols-2">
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
                label="Quantity"
                name="quantity"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={form.values.quantity}
                onChange={(value) => form.setValue('quantity', value)}
                disabled={form.isSubmitting}
                error={form.errors.quantity}
                hint={QUANTITY_HINT}
              />
            </div>
            <ShippingFields
              profiles={profiles}
              values={form.values}
              errors={form.errors}
              onChange={form.setValue}
              disabled={form.isSubmitting}
            />
          </FieldGroup>
        </FormSection>
        <div className="sticky bottom-0 z-10 -mx-5 flex flex-col gap-3 rounded-b-2xl border-t bg-card/95 px-5 py-4 backdrop-blur sm:-mx-6 sm:px-6">
          <FormAlert message={form.formError} />
          <PhotoFailureAlert failures={photoFailures} />
          <p role="status" className="text-sm font-medium empty:hidden">
            {savedNotice}
            {savedNotice === null ? null : (
              <>
                {' '}
                <a href={`#${SELL_ANCHOR.listings}`} className={TEXT_LINK_CLASS}>
                  Go to your listings
                </a>
              </>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button
              type="submit"
              size="lg"
              disabled={form.isSubmitting}
              className="h-12 w-full px-6 text-base sm:w-fit"
            >
              {picker.isUploading
                ? 'Uploading photos…'
                : form.isSubmitting
                  ? 'Saving draft…'
                  : 'Save draft'}
            </Button>
            <p className="text-sm text-muted-foreground">
              Nothing goes on sale until you publish.
            </p>
          </div>
        </div>
      </form>
    </section>
  )
}
