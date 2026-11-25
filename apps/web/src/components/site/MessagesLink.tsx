import { Link } from '@tanstack/react-router'
import { unreadLabel } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { NAV_LINK_CLASS } from './nav-link'

export function MessagesLink({ unreadCount }: { unreadCount: number }) {
  return (
    <Link to={ROUTES.messages} className={NAV_LINK_CLASS}>
      Messages
      {unreadCount === 0 ? null : (
        <>
          <span
            aria-hidden="true"
            className="rounded-full bg-tag px-1.5 text-xs font-bold text-tag-foreground"
          >
            {unreadCount}
          </span>
          <span className="sr-only">, {unreadLabel(unreadCount)}</span>
        </>
      )}
    </Link>
  )
}
