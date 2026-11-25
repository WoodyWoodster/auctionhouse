import { Link } from '@tanstack/react-router'
import type { SessionUser } from '#/lib/auth/session.functions'
import { ROUTES, SITE } from '#/lib/site'
import { AccountMenu } from './AccountMenu'
import { GuestActions } from './GuestActions'
import { MainNav } from './MainNav'

export function SiteHeader({ user }: { user: SessionUser | null }) {
  return (
    <header className="border-b">
      <div className="mx-auto flex min-h-14 max-w-5xl flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 sm:px-6">
        <Link
          to={ROUTES.home}
          className="rounded-sm font-display text-lg font-bold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {SITE.name}
        </Link>
        <MainNav isSignedIn={user !== null} />
        <nav
          aria-label="Account"
          className="ml-auto flex min-w-0 items-center gap-1"
        >
          {user === null ? <GuestActions /> : <AccountMenu user={user} />}
        </nav>
      </div>
    </header>
  )
}
