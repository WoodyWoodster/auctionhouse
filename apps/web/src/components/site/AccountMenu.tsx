import { useState } from 'react'
import { Button } from '#/components/ui/button'
import { authClient } from '#/lib/auth/client'
import type { SessionUser } from '#/lib/auth/session'
import { ROUTES } from '#/lib/site'

export function AccountMenu({ user }: { user: SessionUser }) {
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

  return (
    <>
      <span
        className="hidden min-w-0 truncate px-2 text-sm sm:inline"
        title={user.email}
      >
        {user.name}
      </span>
      <Button
        variant="outline"
        size="lg"
        onClick={signOut}
        disabled={isSigningOut}
        aria-busy={isSigningOut}
      >
        {isSigningOut ? 'Signing out…' : 'Sign out'}
      </Button>
    </>
  )
}
