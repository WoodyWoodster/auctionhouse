import { useRouter } from 'expo-router'
import { useAuth } from './use-auth'

export function useRequireSignIn(): (action: () => void) => void {
  const { isSignedIn } = useAuth()
  const router = useRouter()
  return (action) => {
    if (isSignedIn) {
      action()
    } else {
      router.push('/sign-in')
    }
  }
}
