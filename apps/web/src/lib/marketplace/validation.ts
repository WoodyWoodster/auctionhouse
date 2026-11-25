import type { Currency } from '@auctionhouse/domain'
import type { FieldValidator } from '#/lib/forms/use-form'
import { formatMoney, parseDollars } from '#/lib/money'
import {
  LISTING_LIMITS,
  PROBLEM_REPORT_LIMITS,
  SELLER_LIMITS,
  SHIPPING_PROFILE_LIMITS,
  TRACKING_LIMITS,
} from './limits'

const WHOLE_NUMBER_PATTERN = /^\d+$/
const AMOUNT_FORMAT_MESSAGE =
  'Enter an amount in dollars and cents, like 24 or 24.50.'

function lengthBetween(
  min: number,
  max: number,
  emptyMessage: string,
): FieldValidator {
  return (value) => {
    const { length } = value.trim()
    if (length === 0) {
      return emptyMessage
    }
    if (length < min) {
      return `Use at least ${min} characters.`
    }
    return length > max ? `Use ${max} characters or fewer.` : null
  }
}

function amountValidator(
  currency: Currency,
  minimumMinorUnits: number,
  tooSmallMessage: string,
): FieldValidator {
  return (value) => {
    const minorUnits = parseDollars(value)
    if (minorUnits === null) {
      return AMOUNT_FORMAT_MESSAGE
    }
    if (minorUnits < minimumMinorUnits) {
      return tooSmallMessage
    }
    return minorUnits > LISTING_LIMITS.maxAmountMinorUnits
      ? `Enter ${formatMoney(LISTING_LIMITS.maxAmountMinorUnits, currency)} or less.`
      : null
  }
}

export const validateDisplayName = lengthBetween(
  SELLER_LIMITS.displayNameMinLength,
  SELLER_LIMITS.displayNameMaxLength,
  'Enter the name buyers will see.',
)

export const validateTitle = lengthBetween(
  LISTING_LIMITS.titleMinLength,
  LISTING_LIMITS.titleMaxLength,
  'Enter a title.',
)

export const validateDescription = lengthBetween(
  1,
  LISTING_LIMITS.descriptionMaxLength,
  'Describe the item.',
)

export const validateTrackingNumber = lengthBetween(
  TRACKING_LIMITS.minLength,
  TRACKING_LIMITS.maxLength,
  'Enter the tracking number from your carrier.',
)

export const validateProblemDescription = lengthBetween(
  PROBLEM_REPORT_LIMITS.descriptionMinLength,
  PROBLEM_REPORT_LIMITS.descriptionMaxLength,
  'Describe what went wrong.',
)

export const validateShippingProfileName = lengthBetween(
  SHIPPING_PROFILE_LIMITS.nameMinLength,
  SHIPPING_PROFILE_LIMITS.nameMaxLength,
  'Enter a name for this shipping price, like Small parcel.',
)

export const validateOptionalShippingProfileName: FieldValidator = (value) =>
  value.trim() === '' ? null : validateShippingProfileName(value)

export function priceValidator(currency: Currency): FieldValidator {
  return amountValidator(currency, 1, 'Enter a price above zero.')
}

export function shippingValidator(currency: Currency): FieldValidator {
  return amountValidator(currency, 0, AMOUNT_FORMAT_MESSAGE)
}

export const validateQuantity: FieldValidator = (value) => {
  const trimmed = value.trim()
  const quantity = Number(trimmed)
  if (!WHOLE_NUMBER_PATTERN.test(trimmed) || quantity < 1) {
    return 'Enter a whole number of at least 1.'
  }
  return quantity > LISTING_LIMITS.maxQuantity
    ? `Enter ${LISTING_LIMITS.maxQuantity} or fewer.`
    : null
}

export const alwaysValid: FieldValidator = () => null
