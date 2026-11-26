import { useLocalSearchParams } from 'expo-router'
import { readAuthIntent } from '@/features/auth/auth-intent'
import { AUTH_MODE, AuthScreen } from '@/features/auth/auth-screen'

export default function SignUpRoute() {
  const { intent } = useLocalSearchParams<{ intent?: string }>()
  return <AuthScreen mode={AUTH_MODE.signUp} intent={readAuthIntent(intent)} />
}
