import { Currency } from '@auctionhouse/domain'
import { useRouter } from '@tanstack/react-router'
import { FormAlert } from '#/components/forms/FormAlert'
import { TextField } from '#/components/forms/TextField'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { useForm } from '#/lib/forms/use-form'
import { API_MESSAGE } from '@auctionhouse/api-client'
import { SHIPPING_PROFILE_LIMITS } from '@auctionhouse/api-client'
import {
  createShippingProfile,
  describeShippingProfileFailure,
} from '#/lib/marketplace/selling'
import {
  shippingValidator,
  validateShippingProfileName,
} from '#/lib/marketplace/validation'
import { parseDollars } from '@auctionhouse/api-client'

const VALIDATORS = {
  name: validateShippingProfileName,
  price: shippingValidator(Currency.USD),
}

export function AddShippingProfileForm() {
  const router = useRouter()
  const form = useForm({
    initialValues: { name: '', price: '' },
    validators: VALIDATORS,
    submit: async ({ name, price }) => {
      const priceMinorUnits = parseDollars(price)
      if (priceMinorUnits === null) {
        return API_MESSAGE.invalid
      }
      const result = await createShippingProfile({
        name: name.trim(),
        priceMinorUnits,
      })
      return result.ok ? null : describeShippingProfileFailure(result.failure)
    },
    onSuccess: () => router.invalidate(),
  })

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit}
      aria-busy={form.isSubmitting}
      aria-label="Add a shipping profile"
      className="mt-4"
    >
      <FieldGroup>
        <FormAlert message={form.formError} />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Profile name"
            name="name"
            type="text"
            autoComplete="off"
            value={form.values.name}
            onChange={(value) => form.setValue('name', value)}
            disabled={form.isSubmitting}
            error={form.errors.name}
            hint="Like Small parcel or Guitar box."
            maxLength={SHIPPING_PROFILE_LIMITS.nameMaxLength}
          />
          <TextField
            label="Shipping price"
            name="price"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={form.values.price}
            onChange={(value) => form.setValue('price', value)}
            disabled={form.isSubmitting}
            error={form.errors.price}
            hint="Enter 0 for free shipping."
          />
        </div>
        <Button
          type="submit"
          variant="outline"
          size="lg"
          disabled={form.isSubmitting}
          className="h-11 w-full sm:w-fit sm:px-6"
        >
          {form.isSubmitting ? 'Adding…' : 'Add profile'}
        </Button>
      </FieldGroup>
    </form>
  )
}
