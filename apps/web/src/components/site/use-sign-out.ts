import { useState } from 'react'
import { authClient } from '#/lib/auth/client'
import { ROUTES } from '#/lib/site'

export function useSignOut() {
  const [isSigningOut, setIsSigningOut] = useState(false)

  async function signOut() {
    setIsSigningOut(true)
    try {
      await authClient.signOut()
      window.location.assign(ROUTES.home)
    } catch {
      setIsSigningOut(false)
    }
  }

  return { isSigningOut, signOut }
}
