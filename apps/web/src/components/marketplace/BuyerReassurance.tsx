import { PROBLEM_WINDOW_DAYS } from '@auctionhouse/domain'
import { Link } from '@tanstack/react-router'
import { ShieldCheckIcon } from 'lucide-react'
import { CONTENT_PAGE } from '#/components/content/content-pages'
import { TEXT_LINK_CLASS } from '#/lib/layout'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'

export function BuyerReassurance({ className }: { className?: string }) {
  return (
    <p className={cn('flex items-start gap-2 text-sm', className)}>
      <ShieldCheckIcon
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-success"
      />
      <span className="text-muted-foreground">
        <Link
          to={ROUTES.buyerProtection}
          className={cn(
            TEXT_LINK_CLASS,
            'pointer-coarse:relative pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-3.5',
          )}
        >
          {CONTENT_PAGE.buyerProtection.title}
        </Link>
        : your payment is held until your order arrives. If something is wrong,
        tell us within {PROBLEM_WINDOW_DAYS} days.
      </span>
    </p>
  )
}
