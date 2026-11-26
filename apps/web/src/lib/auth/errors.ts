const AUTH_ERROR_CODE = {
  invalidCredentials: 'INVALID_EMAIL_OR_PASSWORD',
  invalidEmail: 'INVALID_EMAIL',
  passwordTooShort: 'PASSWORD_TOO_SHORT',
  passwordTooLong: 'PASSWORD_TOO_LONG',
  userExists: 'USER_ALREADY_EXISTS',
  userExistsUseAnotherEmail: 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL',
  accountSuspended: 'ACCOUNT_SUSPENDED',
} as const

const HTTP_STATUS = {
  tooManyRequests: 429,
} as const

export const AUTH_MESSAGE = {
  invalidCredentials:
    'That email and password do not match an account. Check both and try again.',
  invalidEmail: 'That email address is not valid. Check it and try again.',
  passwordTooShort: 'That password is too short. Use at least 8 characters.',
  passwordTooLong: 'That password is too long. Use 128 characters or fewer.',
  userExists:
    'An account with this email address already exists. Sign in instead, or use a different address.',
  accountSuspended:
    'This account is suspended, so you cannot sign in. We emailed the reason to this email address when the account was suspended. If you think it is a mistake, reply to that email.',
  tooManyAttempts: 'Too many attempts. Wait a minute, then try again.',
  network:
    'Could not reach Krimsy. Check your connection and try again.',
  unknown: 'Something went wrong on our side. Try again in a moment.',
} as const

export interface AuthFailure {
  status: number
  code?: string | undefined
}

const MESSAGE_BY_CODE: Record<string, string> = {
  [AUTH_ERROR_CODE.invalidCredentials]: AUTH_MESSAGE.invalidCredentials,
  [AUTH_ERROR_CODE.invalidEmail]: AUTH_MESSAGE.invalidEmail,
  [AUTH_ERROR_CODE.passwordTooShort]: AUTH_MESSAGE.passwordTooShort,
  [AUTH_ERROR_CODE.passwordTooLong]: AUTH_MESSAGE.passwordTooLong,
  [AUTH_ERROR_CODE.userExists]: AUTH_MESSAGE.userExists,
  [AUTH_ERROR_CODE.userExistsUseAnotherEmail]: AUTH_MESSAGE.userExists,
  [AUTH_ERROR_CODE.accountSuspended]: AUTH_MESSAGE.accountSuspended,
}

export function describeAuthFailure(failure: AuthFailure): string {
  if (failure.status === HTTP_STATUS.tooManyRequests) {
    return AUTH_MESSAGE.tooManyAttempts
  }
  if (failure.code === undefined) {
    return AUTH_MESSAGE.unknown
  }
  return MESSAGE_BY_CODE[failure.code] ?? AUTH_MESSAGE.unknown
}
