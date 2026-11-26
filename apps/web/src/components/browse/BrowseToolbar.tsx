import type { ReactNode } from 'react'
import { describeTotal } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'

const STICKY_BELOW_HEADER_CLASS = 'sticky top-14 z-30'

interface BrowseToolbarProps {
  total: number
  children: ReactNode
}

export function BrowseToolbar({ total, children }: BrowseToolbarProps) {
  return (
    <div
      className={cn(
        STICKY_BELOW_HEADER_CLASS,
        '-mx-4 flex h-14 items-center gap-2 border-b bg-background px-4 sm:-mx-6 sm:px-6 lg:hidden',
      )}
    >
      {children}
      {total === 0 ? null : (
        <p
          role="status"
          className="ml-auto type-small text-muted-foreground tabular-nums"
        >
          {describeTotal(total)}
        </p>
      )}
    </div>
  )
}
