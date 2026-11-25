import { AUTH_MODE, AuthScreen } from '@/features/auth/auth-screen'

export default function SignUpRoute() {
  return <AuthScreen mode={AUTH_MODE.signUp} />
}
