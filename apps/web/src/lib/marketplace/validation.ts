import {
  type Currency,
  MAX_MESSAGE_LENGTH,
  MAX_REPORT_DETAILS_LENGTH,
  MAX_REVIEW_LENGTH,
  MIN_APPEAL_NOTE_LENGTH,
  MIN_STATEMENT_OF_REASONS_LENGTH,
} from '@auctionhouse/domain'
import { validateEmail } from '#/lib/auth/validation'
import type { FieldValidator } from '#/lib/forms/use-form'
import { formatMoney, parseDollars } from '@auctionhouse/api-client'
import {
  LISTING_LIMITS,
  PROBLEM_REPORT_LIMITS,
  SELLER_LIMITS,
  SHIPPING_PROFILE_LIMITS,
  TRACKING_LIMITS,
} from '@auctionhouse/api-client'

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

function atMost(max: number): FieldValidator {
  return (value) =>
    value.trim().length > max ? `Use ${max} characters or fewer.` : null
}

function chosen(emptyMessage: string): FieldValidator {
  return (value) => (value === '' ? emptyMessage : null)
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

export const validateMessage = lengthBetween(
  1,
  MAX_MESSAGE_LENGTH,
  'Write a message before sending.',
)

export const validateRating = chosen('Choose a rating.')

export const validateReviewBody = atMost(MAX_REVIEW_LENGTH)

export const validateReportReason = chosen('Choose a reason.')

export const validateReportDetails = atMost(MAX_REPORT_DETAILS_LENGTH)

export const validateDismissNote = lengthBetween(
  1,
  MAX_REPORT_DETAILS_LENGTH,
  'Enter a note saying why this report is being dismissed.',
)

export const validateRestoreNote = lengthBetween(
  1,
  MAX_REPORT_DETAILS_LENGTH,
  'Enter a note saying why this listing is allowed.',
)

export const validateAppealNote = lengthBetween(
  MIN_APPEAL_NOTE_LENGTH,
  MAX_REPORT_DETAILS_LENGTH,
  'Say in a sentence or two why this listing should be allowed.',
)

export const validateStatementOfReasons = lengthBetween(
  MIN_STATEMENT_OF_REASONS_LENGTH,
  MAX_REPORT_DETAILS_LENGTH,
  'Enter the statement of reasons the seller will see.',
)

export const validateSuspensionReasons = lengthBetween(
  MIN_STATEMENT_OF_REASONS_LENGTH,
  MAX_REPORT_DETAILS_LENGTH,
  'Enter the statement of reasons the account holder will be emailed.',
)

export const validateLiftNote = lengthBetween(
  1,
  MAX_REPORT_DETAILS_LENGTH,
  'Enter a note saying why the suspension is being lifted.',
)

export const validateAccountEmail: FieldValidator = (value) =>
  value.trim() === ''
    ? 'Enter the email address the account signs in with.'
    : validateEmail(value)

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
