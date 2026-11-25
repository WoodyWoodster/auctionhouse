import { Outlet, createFileRoute } from '@tanstack/react-router'
import { SellNav } from '#/components/sell/SellNav'

export const Route = createFileRoute('/sell')({ component: SellLayout })

function SellLayout() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-4 py-8 sm:px-6 sm:py-12">
      <SellNav />
      <Outlet />
    </main>
  )
}
