import { API_MESSAGE } from '@auctionhouse/api-client'

const AUTH_ERROR_CODE = {
  invalidCredentials: 'INVALID_EMAIL_OR_PASSWORD',
  invalidEmail: 'INVALID_EMAIL',
  passwordTooShort: 'PASSWORD_TOO_SHORT',
  passwordTooLong: 'PASSWORD_TOO_LONG',
  userExists: 'USER_ALREADY_EXISTS',
  userExistsUseAnotherEmail: 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL',
  accountSuspended: 'ACCOUNT_SUSPENDED',
} as const

const TOO_MANY_REQUESTS = 429
const PASSWORD_LENGTH = { min: 8, max: 128 } as const
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const NEW_PASSWORD_HINT = `At least ${PASSWORD_LENGTH.min} characters.`

const AUTH_MESSAGE = {
  invalidCredentials:
    'That email and password do not match an account. Check both and try again.',
  invalidEmail: 'That email address is not valid. Check it and try again.',
  passwordTooShort: `That password is too short. Use at least ${PASSWORD_LENGTH.min} characters.`,
  passwordTooLong: `That password is too long. Use ${PASSWORD_LENGTH.max} characters or fewer.`,
  userExists:
    'An account with this email address already exists. Sign in instead, or use a different address.',
  accountSuspended:
    'This account is suspended, so you cannot sign in. We emailed the reason to this email address when the account was suspended. If you think it is a mistake, reply to that email.',
  tooManyAttempts: 'Too many attempts. Wait a minute, then try again.',
} as const

const MESSAGE_BY_CODE: Record<string, string> = {
  [AUTH_ERROR_CODE.invalidCredentials]: AUTH_MESSAGE.invalidCredentials,
  [AUTH_ERROR_CODE.invalidEmail]: AUTH_MESSAGE.invalidEmail,
  [AUTH_ERROR_CODE.passwordTooShort]: AUTH_MESSAGE.passwordTooShort,
  [AUTH_ERROR_CODE.passwordTooLong]: AUTH_MESSAGE.passwordTooLong,
  [AUTH_ERROR_CODE.userExists]: AUTH_MESSAGE.userExists,
  [AUTH_ERROR_CODE.userExistsUseAnotherEmail]: AUTH_MESSAGE.userExists,
  [AUTH_ERROR_CODE.accountSuspended]: AUTH_MESSAGE.accountSuspended,
}

export interface AuthFailure {
  status?: number | undefined
  code?: string | undefined
}

export function describeAuthFailure(failure: AuthFailure): string {
  if (failure.status === TOO_MANY_REQUESTS) {
    return AUTH_MESSAGE.tooManyAttempts
  }
  if (failure.status === undefined || failure.status === 0) {
    return API_MESSAGE.network
  }
  return failure.code === undefined
    ? API_MESSAGE.unknown
    : (MESSAGE_BY_CODE[failure.code] ?? API_MESSAGE.unknown)
}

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
