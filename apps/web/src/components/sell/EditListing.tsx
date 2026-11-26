import { useRouter } from '@tanstack/react-router'
import { FormAlert } from '#/components/forms/FormAlert'
import { TextAreaField } from '#/components/forms/TextAreaField'
import { TextField } from '#/components/forms/TextField'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { useForm } from '#/lib/forms/use-form'
import { describeEditFailure, editListing } from '#/lib/marketplace/selling'
import {
  priceValidator,
  validateDescription,
  validateQuantity,
  validateTitle,
} from '#/lib/marketplace/validation'
import {
  LISTING_LIMITS,
  parseDollars,
  toDecimalAmount,
} from '@auctionhouse/api-client'
import type { GradedSellerListing } from '@auctionhouse/api-client'
import { PayoutBreakdown } from './PayoutBreakdown'
import { FORM_COLUMNS_CLASS } from './listing-form-layout'

const INVALID_PRICE_MESSAGE = 'Enter the price in dollars, like 24 or 24.50.'

export function EditListing({ listing }: { listing: GradedSellerListing }) {
  const router = useRouter()
  const form = useForm({
    initialValues: {
      title: listing.title,
      description: listing.description,
      price: toDecimalAmount(listing.priceMinorUnits, listing.currency),
      quantity: String(listing.quantity),
    },
    validators: {
      title: validateTitle,
      description: validateDescription,
      price: priceValidator(listing.currency),
      quantity: validateQuantity,
    },
    submit: async (values) => {
      const priceMinorUnits = parseDollars(values.price)
      if (priceMinorUnits === null) {
        return INVALID_PRICE_MESSAGE
      }
      const quantity = Number(values.quantity)
      const result = await editListing(listing.id, {
        title: values.title.trim(),
        description: values.description.trim(),
        priceMinorUnits,
        ...(quantity === listing.quantity ? {} : { quantity }),
      })
      if (!result.ok) {
        await router.invalidate()
        return describeEditFailure(result.failure)
      }
      return null
    },
    onSuccess: () => router.invalidate(),
  })

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit}
      aria-busy={form.isSubmitting}
      aria-label={`Edit ${listing.title}`}
    >
      <FieldGroup className="gap-4">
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
        <div className={FORM_COLUMNS_CLASS}>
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
          />
          <TextField
            label="In stock"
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
        <PayoutBreakdown
          itemMinorUnits={parseDollars(form.values.price)}
          shippingMinorUnits={listing.shippingMinorUnits}
          currency={listing.currency}
          className="bg-card"
        />
        <Button
          type="submit"
          disabled={form.isSubmitting}
          className="w-fit"
        >
          {form.isSubmitting ? 'Saving…' : 'Save changes'}
        </Button>
      </FieldGroup>
    </form>
  )
}
