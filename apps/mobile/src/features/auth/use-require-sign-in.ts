import { useRouter } from 'expo-router'
import { AUTH_INTENT, type AuthIntent } from './auth-intent'
import { useAuth } from './use-auth'

export function useRequireSignIn(
  intent: AuthIntent = AUTH_INTENT.general,
): (action: () => void) => void {
  const { isSignedIn } = useAuth()
  const router = useRouter()
  return (action) => {
    if (isSignedIn) {
      action()
    } else {
      router.push({ pathname: '/sign-in', params: { intent } })
    }
  }
}
