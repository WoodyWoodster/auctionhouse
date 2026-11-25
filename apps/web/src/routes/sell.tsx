import { Outlet, createFileRoute } from '@tanstack/react-router'
import { SellNav } from '#/components/sell/SellNav'
import { CONTAINER_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'

export const Route = createFileRoute('/sell')({ component: SellLayout })

function SellLayout() {
  return (
    <main
      className={cn(CONTAINER_CLASS, 'flex flex-1 flex-col gap-8 py-6 sm:py-10')}
    >
      <SellNav />
      <Outlet />
    </main>
  )
}
