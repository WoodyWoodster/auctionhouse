import { Link } from '@tanstack/react-router'
import type { SessionUser } from '#/lib/auth/session.functions'
import { CONTAINER_CLASS } from '#/lib/layout'
import { ROUTES, SITE } from '#/lib/site'
import { cn } from '#/lib/utils'
import { AccountMenu } from './AccountMenu'
import { GuestActions } from './GuestActions'
import { MainNav } from './MainNav'

interface SiteHeaderProps {
  user: SessionUser | null
  cartItemCount: number | null
}

export function SiteHeader({ user, cartItemCount }: SiteHeaderProps) {
  return (
    <header className="border-b">
      <div className={cn(
          CONTAINER_CLASS,
          'flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 py-2',
        )}>
        <Link
          to={ROUTES.home}
          className="rounded-sm font-display text-lg font-bold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {SITE.name}
        </Link>
        <MainNav isSignedIn={user !== null} cartItemCount={cartItemCount} />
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
