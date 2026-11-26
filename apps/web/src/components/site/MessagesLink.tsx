import { Link } from '@tanstack/react-router'
import { unreadLabel } from '@auctionhouse/api-client'
import { MessageSquareIcon } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import { CountBadge } from './CountBadge'
import { ICON_STROKE } from './menu-styles'

interface MessagesLinkProps {
  unreadCount: number
  className?: string
}

export function MessagesLink({ unreadCount, className }: MessagesLinkProps) {
  return (
    <Button
      asChild
      variant="ghost"
      size="icon"
      className={cn('relative', className)}
    >
      <Link to={ROUTES.messages}>
        <MessageSquareIcon aria-hidden="true" strokeWidth={ICON_STROKE} />
        <span className="sr-only">Messages</span>
        {unreadCount === 0 ? null : (
          <>
            <CountBadge
              count={unreadCount}
              className="absolute top-0 right-0 ring-2 ring-background"
            />
            <span className="sr-only">, {unreadLabel(unreadCount)}</span>
          </>
        )}
      </Link>
    </Button>
  )
}
