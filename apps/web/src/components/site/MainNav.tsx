import { Link } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'
import type { Account } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { CartLink } from './CartLink'
import { MessagesLink } from './MessagesLink'

interface MainNavProps {
  isSignedIn: boolean
  account: Account | null
  cartItemCount: number | null
}

export function MainNav({ isSignedIn, account, cartItemCount }: MainNavProps) {
  return (
    <nav aria-label="Main" className="flex flex-wrap items-center">
      <Button asChild variant="ghost" size="lg">
        <Link to={ROUTES.sell}>Sell</Link>
      </Button>
      {isSignedIn ? (
        <>
          <Button asChild variant="ghost" size="lg">
            <Link to={ROUTES.orders}>Orders</Link>
          </Button>
          <MessagesLink unreadCount={account?.unreadConversations ?? 0} />
        </>
      ) : null}
      {account?.admin === true ? (
        <Button asChild variant="ghost" size="lg">
          <Link to={ROUTES.admin}>Admin</Link>
        </Button>
      ) : null}
      <CartLink itemCount={cartItemCount} />
    </nav>
  )
}
