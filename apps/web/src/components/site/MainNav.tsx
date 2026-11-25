import { Link } from '@tanstack/react-router'
import type { Account } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { MessagesLink } from './MessagesLink'
import { NAV_LINK_CLASS } from './nav-link'

interface MainNavProps {
  isSignedIn: boolean
  account: Account | null
}

export function MainNav({ isSignedIn, account }: MainNavProps) {
  return (
    <nav
      aria-label="Main"
      className="ml-auto flex shrink-0 items-center gap-x-5 sm:gap-x-7"
    >
      <Link to={ROUTES.sell} className={NAV_LINK_CLASS}>
        Sell
      </Link>
      {isSignedIn ? (
        <>
          <Link to={ROUTES.orders} className={NAV_LINK_CLASS}>
            Orders
          </Link>
          <MessagesLink unreadCount={account?.unreadConversations ?? 0} />
        </>
      ) : null}
      {account?.admin === true ? (
        <Link to={ROUTES.admin} className={NAV_LINK_CLASS}>
          Admin
        </Link>
      ) : null}
    </nav>
  )
}
