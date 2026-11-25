import { Link } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'
import { unreadLabel } from '#/lib/marketplace/conversations'
import { ROUTES } from '#/lib/site'

export function MessagesLink({ unreadCount }: { unreadCount: number }) {
  return (
    <Button asChild variant="ghost" size="lg">
      <Link to={ROUTES.messages}>
        Messages
        {unreadCount === 0 ? null : (
          <>
            <span
              aria-hidden="true"
              className="rounded-full bg-tag px-1.5 text-xs font-bold text-tag-foreground tabular-nums"
            >
              {unreadCount}
            </span>
            <span className="sr-only">, {unreadLabel(unreadCount)}</span>
          </>
        )}
      </Link>
    </Button>
  )
}
