import { Link } from '@tanstack/react-router'
import { CONTAINER_CLASS } from '#/lib/layout'
import { ROUTES, SITE } from '#/lib/site'
import { useShell } from '#/lib/use-shell'
import { cn } from '#/lib/utils'
import { ThemeToggle } from './ThemeToggle'
import { Wordmark } from './Wordmark'

const LINK_CLASS =
  'inline-flex min-h-11 items-center rounded-sm text-[0.9375rem] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline sm:min-h-9'

const HEADING_CLASS = 'mb-1 text-sm font-semibold'

export function SiteFooter() {
  const { verticals } = useShell()

  return (
    <footer className="mt-16 border-t bg-muted/50">
      <div className={cn(CONTAINER_CLASS, 'py-10 sm:py-12')}>
        <div className="grid gap-10 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <Wordmark />
            <p className="mt-2 max-w-sm text-[0.9375rem] text-muted-foreground">
              {SITE.description}
            </p>
          </div>
          <nav aria-label="Browse by department">
            <h2 className={HEADING_CLASS}>Browse</h2>
            <ul>
              {verticals.map((vertical) => (
                <li key={vertical.id}>
                  <Link
                    to={ROUTES.category}
                    params={{ _splat: vertical.id }}
                    className={LINK_CLASS}
                  >
                    {vertical.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to={ROUTES.search} className={LINK_CLASS}>
                  All listings
                </Link>
              </li>
            </ul>
          </nav>
          <nav aria-label="Selling and your account">
            <h2 className={HEADING_CLASS}>Sell and manage</h2>
            <ul>
              <li>
                <Link to={ROUTES.sell} className={LINK_CLASS}>
                  Sell on {SITE.name}
                </Link>
              </li>
              <li>
                <Link to={ROUTES.orders} className={LINK_CLASS}>
                  Your orders
                </Link>
              </li>
              <li>
                <Link to={ROUTES.cart} className={LINK_CLASS}>
                  Your cart
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
          <p className="text-sm text-muted-foreground">
            {SITE.name} is in early development.
          </p>
          <ThemeToggle />
        </div>
      </div>
    </footer>
  )
}
