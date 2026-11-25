import { authClient } from '@/lib/auth/auth-client'

export const AUTH_STATUS = {
  loading: 'loading',
  signedIn: 'signed_in',
  signedOut: 'signed_out',
} as const
export type AuthStatus = (typeof AUTH_STATUS)[keyof typeof AUTH_STATUS]

export interface AuthUser {
  id: string
  name: string
  email: string
}

export interface Auth {
  status: AuthStatus
  user: AuthUser | null
  isSignedIn: boolean
}

export function useAuth(): Auth {
  const session = authClient.useSession()
  const user = session.data?.user ?? null
  if (user !== null) {
    return {
      status: AUTH_STATUS.signedIn,
      user: { id: user.id, name: user.name, email: user.email },
      isSignedIn: true,
    }
  }
  return {
    status: session.isPending ? AUTH_STATUS.loading : AUTH_STATUS.signedOut,
    user: null,
    isSignedIn: false,
  }
}
