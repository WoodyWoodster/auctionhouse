import { Link } from '@tanstack/react-router'
import type { SessionUser } from '#/lib/auth/session'
import type { Account, NavVertical } from '@auctionhouse/api-client'
import { CONTAINER_CLASS } from '#/lib/layout'
import { ROUTES, SITE } from '#/lib/site'
import { cn } from '#/lib/utils'
import { AccountMenu } from './AccountMenu'
import { GuestActions } from './GuestActions'
import { HeaderSearch } from './HeaderSearch'
import { MainNav } from './MainNav'
import { VerticalNav } from './VerticalNav'

interface SiteHeaderProps {
  user: SessionUser | null
  account: Account | null
  cartItemCount: number | null
  verticals: readonly NavVertical[]
}

export function SiteHeader({
  user,
  account,
  cartItemCount,
  verticals,
}: SiteHeaderProps) {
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
        <HeaderSearch />
        <MainNav
          isSignedIn={user !== null}
          account={account}
          cartItemCount={cartItemCount}
        />
        <nav
          aria-label="Account"
          className="ml-auto flex min-w-0 items-center gap-1"
        >
          {user === null ? <GuestActions /> : <AccountMenu user={user} />}
        </nav>
      </div>
      <VerticalNav verticals={verticals} />
    </header>
  )
}
