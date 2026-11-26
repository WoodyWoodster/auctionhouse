import { Currency } from '@auctionhouse/domain'
import { SelectField } from '#/components/forms/SelectField'
import { TextField } from '#/components/forms/TextField'
import { NativeSelectOption } from '#/components/ui/native-select'
import type { ShippingProfile } from '@auctionhouse/api-client'
import { SHIPPING_PROFILE_LIMITS } from '@auctionhouse/api-client'
import { formatMoney } from '@auctionhouse/api-client'
import { FORM_COLUMNS_CLASS } from './listing-form-layout'

export const ONE_OFF_SHIPPING = ''

export const SHIPPING_FIELD = {
  profile: 'shippingProfile',
  price: 'shipping',
  profileName: 'profileName',
} as const
type ShippingFieldName = (typeof SHIPPING_FIELD)[keyof typeof SHIPPING_FIELD]

interface ShippingFieldsProps {
  profiles: readonly ShippingProfile[]
  values: Record<ShippingFieldName, string>
  errors: Partial<Record<ShippingFieldName, string>>
  onChange: (field: ShippingFieldName, value: string) => void
  disabled: boolean
}

export function ShippingFields({
  profiles,
  values,
  errors,
  onChange,
  disabled,
}: ShippingFieldsProps) {
  const isOneOff = values[SHIPPING_FIELD.profile] === ONE_OFF_SHIPPING

  return (
    <>
      {profiles.length === 0 ? null : (
        <SelectField
          label="Shipping"
          name={SHIPPING_FIELD.profile}
          value={values[SHIPPING_FIELD.profile]}
          onChange={(value) => onChange(SHIPPING_FIELD.profile, value)}
          disabled={disabled}
          hint="A listing on a profile follows the profile when you change its price."
          required={false}
        >
          <NativeSelectOption value={ONE_OFF_SHIPPING}>
            A price for this listing only
          </NativeSelectOption>
          {profiles.map((profile) => (
            <NativeSelectOption key={profile.id} value={profile.id}>
              {profile.name}, {formatMoney(profile.priceMinorUnits, Currency.USD)}
            </NativeSelectOption>
          ))}
        </SelectField>
      )}
      {isOneOff ? (
        <div className={FORM_COLUMNS_CLASS}>
          <TextField
            label="Shipping price"
            name={SHIPPING_FIELD.price}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={values[SHIPPING_FIELD.price]}
            onChange={(value) => onChange(SHIPPING_FIELD.price, value)}
            disabled={disabled}
            error={errors[SHIPPING_FIELD.price]}
            hint="Enter 0 for free shipping."
          />
          <TextField
            label="Save as profile (optional)"
            name={SHIPPING_FIELD.profileName}
            type="text"
            autoComplete="off"
            value={values[SHIPPING_FIELD.profileName]}
            onChange={(value) => onChange(SHIPPING_FIELD.profileName, value)}
            disabled={disabled}
            error={errors[SHIPPING_FIELD.profileName]}
            hint="Name it, like Small parcel, to reuse this price on later listings."
            required={false}
            maxLength={SHIPPING_PROFILE_LIMITS.nameMaxLength}
          />
        </div>
      ) : null}
    </>
  )
}
