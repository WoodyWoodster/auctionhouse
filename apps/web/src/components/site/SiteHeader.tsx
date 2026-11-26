import { Link } from '@tanstack/react-router'
import type { SessionUser } from '#/lib/auth/session'
import type { Account, NavVertical } from '@auctionhouse/api-client'
import { Button } from '#/components/ui/button'
import { CONTAINER_CLASS } from '#/lib/layout'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import { AccountMenu } from './AccountMenu'
import { CartLink } from './CartLink'
import { DepartmentBar } from './DepartmentBar'
import { DepartmentsMenu } from './DepartmentsMenu'
import { GuestActions } from './GuestActions'
import { LogoLink } from './Logo'
import { MessagesLink } from './MessagesLink'
import { MobileMenu } from './MobileMenu'
import { SearchForm } from './SearchForm'
import { sellLinkLabel } from './sell-link'
import { SHELL_LAYOUT, useShellLayout } from './shell-layout'

const HEADER_ROW_CLASS = 'flex h-14 items-center lg:h-16'

interface SiteHeaderProps {
  user: SessionUser | null
  account: Account | null
  isSeller: boolean
  cartItemCount: number | null
  verticals: readonly NavVertical[]
}

export function SiteHeader({
  user,
  account,
  isSeller,
  cartItemCount,
  verticals,
}: SiteHeaderProps) {
  const layout = useShellLayout()

  if (layout === SHELL_LAYOUT.minimal) {
    return (
      <header className="border-b bg-background">
        <div className={cn(CONTAINER_CLASS, HEADER_ROW_CLASS)}>
          <LogoLink />
        </div>
      </header>
    )
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className={cn(CONTAINER_CLASS, HEADER_ROW_CLASS, 'gap-2 lg:gap-3')}>
          <MobileMenu
            user={user}
            account={account}
            isSeller={isSeller}
            verticals={verticals}
            className="-ml-2 lg:hidden"
          />
          <LogoLink />
          <DepartmentsMenu
            verticals={verticals}
            label="Departments"
            className="ml-2 hidden lg:inline-flex"
          />
          <SearchForm className="mx-2 hidden max-w-180 min-w-0 flex-1 md:flex" />
          <nav
            aria-label="Account"
            className="-mr-2 ml-auto flex shrink-0 items-center gap-1"
          >
            <Button
              asChild
              variant="outline"
              className="mr-1 hidden lg:inline-flex"
            >
              <Link to={ROUTES.sell}>{sellLinkLabel(isSeller)}</Link>
            </Button>
            {user === null ? (
              <GuestActions />
            ) : (
              <>
                <MessagesLink
                  unreadCount={account?.unreadConversations ?? 0}
                  className="hidden lg:inline-flex"
                />
                <AccountMenu user={user} account={account} />
              </>
            )}
            <CartLink itemCount={cartItemCount} />
          </nav>
        </div>
      </header>
      <div className="border-b bg-background md:hidden">
        <SearchForm className={cn(CONTAINER_CLASS, 'py-2')} />
      </div>
      {layout === SHELL_LAYOUT.browse ? (
        <DepartmentBar verticals={verticals} />
      ) : null}
    </>
  )
}
