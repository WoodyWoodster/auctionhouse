import type { ReactNode } from 'react'
import { CONTAINER_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'
import { SellNav } from './SellNav'

export function SellerShell({ children }: { children: ReactNode }) {
  return (
    <div
      className={cn(
        CONTAINER_CLASS,
        'flex flex-1 flex-col gap-6 pt-1 pb-10 lg:grid lg:grid-cols-[13.75rem_minmax(0,1fr)] lg:items-start lg:gap-x-10 lg:pt-10 lg:pb-16',
      )}
    >
      <SellNav />
      <div className="flex min-w-0 flex-col gap-8">{children}</div>
    </div>
  )
}
