import { useLocation } from '@tanstack/react-router'
import type { SessionUser } from '#/lib/auth/session'
import type { Account, NavVertical } from '@auctionhouse/api-client'
import { CONTAINER_CLASS } from '#/lib/layout'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import { AccountMenu } from './AccountMenu'
import { CartLink } from './CartLink'
import { GuestActions } from './GuestActions'
import { MainNav } from './MainNav'
import { SearchForm } from './SearchForm'
import { VerticalNav } from './VerticalNav'
import { Wordmark } from './Wordmark'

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
  const isHome =
    useLocation({ select: (location) => location.pathname }) === ROUTES.home

  return (
    <header className="border-b bg-background">
      <div
        className={cn(
          CONTAINER_CLASS,
          'flex flex-wrap items-center gap-x-2 gap-y-2 py-2.5 md:flex-nowrap md:gap-x-5 md:py-3',
        )}
      >
        <Wordmark />
        {isHome ? null : (
          <SearchForm
            variant="header"
            label="Search all listings"
            placeholder="Search all listings"
            className="order-last w-full md:order-none md:max-w-2xl md:flex-1"
          />
        )}
        <nav
          aria-label="Account"
          className="ml-auto flex min-w-0 items-center gap-1"
        >
          {user === null ? <GuestActions /> : <AccountMenu user={user} />}
        </nav>
        <CartLink itemCount={cartItemCount} />
      </div>
      <div className="border-t bg-muted/50">
        <div
          className={cn(
            CONTAINER_CLASS,
            'scrollbar-none flex items-center justify-between gap-6 overflow-x-auto',
          )}
        >
          <VerticalNav verticals={verticals} />
          <MainNav isSignedIn={user !== null} account={account} />
        </div>
      </div>
    </header>
  )
}
