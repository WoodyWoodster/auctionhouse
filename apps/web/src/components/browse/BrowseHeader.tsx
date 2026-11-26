import type { ReactNode } from 'react'
import { describeTotal } from '@auctionhouse/api-client'
import { PAGE_TITLE_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'

interface BrowseHeaderProps {
  title: string
  total: number
  totalClassName?: string
  breadcrumb?: ReactNode
  sort?: ReactNode
  children?: ReactNode
}

export function BrowseHeader({
  title,
  total,
  totalClassName,
  breadcrumb,
  sort,
  children,
}: BrowseHeaderProps) {
  return (
    <header className="flex flex-col gap-3">
      {breadcrumb}
      <div className="flex items-center justify-between gap-x-6">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className={cn(PAGE_TITLE_CLASS, 'min-w-0 break-words')}>
            {title}
          </h1>
          {total === 0 ? null : (
            <p
              role="status"
              className={cn(
                'type-ui text-muted-foreground tabular-nums',
                totalClassName,
              )}
            >
              {describeTotal(total)}
            </p>
          )}
        </div>
        {sort}
      </div>
      {children}
    </header>
  )
}
