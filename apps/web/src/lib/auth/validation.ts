const PASSWORD_LENGTH = { min: 8, max: 128 } as const
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type FieldValidator = (value: string) => string | null

export const validateName: FieldValidator = (value) =>
  value.trim() === '' ? 'Enter your name.' : null

export const validateEmail: FieldValidator = (value) => {
  if (value.trim() === '') {
    return 'Enter your email address.'
  }
  return EMAIL_PATTERN.test(value.trim())
    ? null
    : 'Enter an email address like name@example.com.'
}

export const validateNewPassword: FieldValidator = (value) => {
  if (value.length < PASSWORD_LENGTH.min) {
    return `Use at least ${PASSWORD_LENGTH.min} characters.`
  }
  return value.length > PASSWORD_LENGTH.max
    ? `Use ${PASSWORD_LENGTH.max} characters or fewer.`
    : null
}

export const validateCurrentPassword: FieldValidator = (value) =>
  value === '' ? 'Enter your password.' : null
