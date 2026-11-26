import { useLocalSearchParams } from 'expo-router'
import { readAuthIntent } from '@/features/auth/auth-intent'
import { AUTH_MODE, AuthScreen } from '@/features/auth/auth-screen'

export default function SignInRoute() {
  const { intent } = useLocalSearchParams<{ intent?: string }>()
  return <AuthScreen mode={AUTH_MODE.signIn} intent={readAuthIntent(intent)} />
}
