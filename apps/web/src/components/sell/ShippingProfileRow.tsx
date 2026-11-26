import {
  API_MESSAGE,
  type ShippingProfile,
  formatMoney,
  parseDollars,
  toDecimalAmount,
} from '@auctionhouse/api-client'
import { Currency } from '@auctionhouse/domain'
import { useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { TextField } from '#/components/forms/TextField'
import { Button } from '#/components/ui/button'
import { useForm } from '#/lib/forms/use-form'
import {
  changeShippingProfilePrice,
  describeShippingProfileFailure,
} from '#/lib/marketplace/selling'
import { shippingValidator } from '#/lib/marketplace/validation'
import { cn } from '#/lib/utils'
import { SHIPPING_PROFILE_COLUMNS_CLASS } from './shipping-profile-columns'

const PROFILE_CURRENCY = Currency.USD
const VALIDATORS = { price: shippingValidator(PROFILE_CURRENCY) }
const ROW_CLASS = 'min-h-11 px-4 py-2 sm:px-5'

interface ShippingProfileRowProps {
  profile: ShippingProfile
  onNotice: (notice: string | null) => void
}

export function ShippingProfileRow({
  profile,
  onNotice,
}: ShippingProfileRowProps) {
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)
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

  if (!isEditing) {
    return (
      <li
        className={cn(ROW_CLASS, SHIPPING_PROFILE_COLUMNS_CLASS, 'type-ui')}
      >
        <span className="min-w-0 font-medium break-words">{profile.name}</span>
        <span className="text-right tabular-nums">
          {formatMoney(profile.priceMinorUnits, PROFILE_CURRENCY)}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsEditing(true)}
          aria-label={`Change the price of ${profile.name}`}
          className="justify-self-end"
        >
          Change price
        </Button>
      </li>
    )
  }

  return (
    <li className={ROW_CLASS}>
      <form
        noValidate
        onSubmit={form.handleSubmit}
        aria-busy={form.isSubmitting}
        className="flex flex-col gap-3 py-1.5"
      >
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-40 flex-1 sm:max-w-xs">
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
          <div className="flex h-11 items-center gap-2">
            <Button type="submit" disabled={form.isSubmitting}>
              {form.isSubmitting ? 'Saving…' : 'Save price'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={form.isSubmitting}
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
        <FormAlert message={form.formError} />
      </form>
    </li>
  )
}
