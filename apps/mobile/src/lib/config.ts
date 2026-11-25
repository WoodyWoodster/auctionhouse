const DEFAULT_API_URL = 'https://krimsy.com'
const TRAILING_SLASHES = /\/+$/

export function normalizeBaseUrl(raw: string | undefined): string {
  const value = raw?.trim() ?? ''
  return (value === '' ? DEFAULT_API_URL : value).replace(TRAILING_SLASHES, '')
}

export const API_BASE_URL = normalizeBaseUrl(process.env.EXPO_PUBLIC_API_URL)

export const WEB_PATH = {
  sell: '/sell',
  sellOnboarding: '/sell/onboarding',
} as const
export type WebPath = (typeof WEB_PATH)[keyof typeof WEB_PATH]

export function absoluteUrl(path: string): string {
  return `${API_BASE_URL}${path}`
}
