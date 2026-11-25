export const LISTING_LIMITS = {
  titleMinLength: 3,
  titleMaxLength: 120,
  descriptionMaxLength: 5000,
  maxAmountMinorUnits: 100_000_00,
  maxQuantity: 999,
} as const

export const SELLER_LIMITS = {
  displayNameMinLength: 2,
  displayNameMaxLength: 60,
} as const

export const TRACKING_LIMITS = {
  minLength: 3,
  maxLength: 64,
} as const

export const PROBLEM_REPORT_LIMITS = {
  descriptionMinLength: 10,
  descriptionMaxLength: 2000,
} as const

export const SHIPPING_PROFILE_LIMITS = {
  nameMinLength: 2,
  nameMaxLength: 60,
} as const
