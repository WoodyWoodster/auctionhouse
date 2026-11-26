import type { ReactNode } from 'react'
import { PAGE_TITLE_CLASS } from '#/lib/layout'

interface SellerPageHeaderProps {
  title: string
  description?: ReactNode
  actions?: ReactNode
}

export function SellerPageHeader({
  title,
  description,
  actions,
}: SellerPageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        <h1 className={PAGE_TITLE_CLASS}>{title}</h1>
        {description === undefined ? null : (
          <p className="mt-1 max-w-prose type-ui text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {actions === undefined ? null : (
        <div className="flex flex-wrap gap-3">{actions}</div>
      )}
    </header>
  )
}
