import { Currency } from '@auctionhouse/domain'
import { useRouter } from '@tanstack/react-router'
import { FormAlert } from '#/components/forms/FormAlert'
import { TextField } from '#/components/forms/TextField'
import { Button } from '#/components/ui/button'
import { useForm } from '#/lib/forms/use-form'
import { API_MESSAGE } from '@auctionhouse/api-client'
import {
  changeShippingProfilePrice,
  describeShippingProfileFailure,
} from '#/lib/marketplace/selling'
import type { ShippingProfile } from '@auctionhouse/api-client'
import { shippingValidator } from '#/lib/marketplace/validation'
import { formatMoney, parseDollars, toDecimalAmount } from '@auctionhouse/api-client'

const PROFILE_CURRENCY = Currency.USD
const VALIDATORS = { price: shippingValidator(PROFILE_CURRENCY) }

interface ShippingProfileRowProps {
  profile: ShippingProfile
  onNotice: (notice: string | null) => void
}

export function ShippingProfileRow({
  profile,
  onNotice,
}: ShippingProfileRowProps) {
  const router = useRouter()
  const form = useForm({
    initialValues: {
      price: toDecimalAmount(profile.priceMinorUnits, PROFILE_CURRENCY),
    },
    validators: VALIDATORS,
    submit: async ({ price }) => {
      onNotice(null)
      const priceMinorUnits = parseDollars(price)
      if (priceMinorUnits === null) {
        return API_MESSAGE.invalid
      }
      const result = await changeShippingProfilePrice(
        profile.id,
        priceMinorUnits,
      )
      if (!result.ok) {
        return describeShippingProfileFailure(result.failure)
      }
      onNotice(
        `${profile.name} now costs ${formatMoney(priceMinorUnits, PROFILE_CURRENCY)}. Listings that use it were updated.`,
      )
      return null
    },
    onSuccess: () => router.invalidate(),
  })

  return (
    <li className="py-4">
      <form
        noValidate
        onSubmit={form.handleSubmit}
        aria-busy={form.isSubmitting}
        className="flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-40 flex-1">
            <TextField
              label={`${profile.name} price`}
              name="price"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={form.values.price}
              onChange={(value) => form.setValue('price', value)}
              disabled={form.isSubmitting}
              error={form.errors.price}
            />
          </div>
          <Button
            type="submit"
            variant="outline"
            size="lg"
            disabled={form.isSubmitting}
            className="h-11 px-4"
          >
            {form.isSubmitting ? 'Saving…' : 'Change price'}
          </Button>
        </div>
        <FormAlert message={form.formError} />
      </form>
    </li>
  )
}
