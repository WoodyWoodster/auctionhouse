import { useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '#/components/ui/button'
import { authClient } from '#/lib/auth/client'
import type { SessionUser } from '#/lib/auth/session.functions'

export function AccountMenu({ user }: { user: SessionUser }) {
  const router = useRouter()
  const [isSigningOut, setIsSigningOut] = useState(false)

  async function signOut() {
    setIsSigningOut(true)
    try {
      await authClient.signOut()
    } finally {
      await router.invalidate()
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
