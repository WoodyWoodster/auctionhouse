import { Outlet, createFileRoute } from '@tanstack/react-router'
import { SellNav } from '#/components/sell/SellNav'
import { CONTAINER_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'

export const Route = createFileRoute('/sell')({ component: SellLayout })

function SellLayout() {
  return (
    <main
      className={cn(CONTAINER_CLASS, 'flex flex-1 flex-col gap-10 py-8 sm:py-12')}
    >
      <SellNav />
      <Outlet />
    </main>
  )
}
