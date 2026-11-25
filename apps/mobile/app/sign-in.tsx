import { AUTH_MODE, AuthScreen } from '@/features/auth/auth-screen'

export default function SignInRoute() {
  return <AuthScreen mode={AUTH_MODE.signIn} />
}
