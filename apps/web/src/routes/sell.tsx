import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/sell')({ component: SellLayout })

function SellLayout() {
  return (
    <main className="flex flex-1 flex-col">
      <Outlet />
    </main>
  )
}
