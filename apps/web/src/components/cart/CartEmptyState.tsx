import { Link } from '@tanstack/react-router'
import { ShoppingBagIcon } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { ROUTES } from '#/lib/site'
import { useShell } from '#/lib/use-shell'

export function CartEmptyState() {
  const { verticals } = useShell()

  return (
    <div className="mt-6 flex flex-col items-start gap-5 rounded-2xl border border-dashed border-border-strong p-6 sm:p-10">
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary"
      >
        <ShoppingBagIcon className="size-6" />
      </span>
      <p className="max-w-md text-lg">
        Your cart is empty. Add items from any seller and pay for them all at
        once.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button asChild size="lg" className="h-12 px-6 text-base">
          <Link to={ROUTES.home}>Browse listings</Link>
        </Button>
        {verticals.map((vertical) => (
          <Button
            key={vertical.id}
            asChild
            variant="outline"
            size="lg"
            className="h-12 rounded-full px-5"
          >
            <Link to={ROUTES.category} params={{ _splat: vertical.id }}>
              {vertical.name}
            </Link>
          </Button>
        ))}
      </div>
    </div>
  )
}
