import { Link } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'
import { CONTAINER_CLASS } from '#/lib/layout'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'

interface PageMessageProps {
  title: string
  children: string
}

export function PageMessage({ title, children }: PageMessageProps) {
  return (
    <main className={cn(CONTAINER_CLASS, 'flex-1 py-12 sm:py-20')}>
      <h1 className="font-display text-3xl font-bold tracking-tight">
        {title}
      </h1>
      <p className="mt-4 max-w-md text-lg">{children}</p>
      <Button asChild size="lg" className="mt-6 h-11 px-4">
        <Link to={ROUTES.home}>Browse listings</Link>
      </Button>
    </main>
  )
}

export function NotFoundPage() {
  return (
    <PageMessage title="Page not found">
      There is nothing at this address. It may have been sold, removed or
      mistyped.
    </PageMessage>
  )
}

export function ErrorPage() {
  return (
    <PageMessage title="This page could not load">
      Something went wrong on our side. Try again in a moment.
    </PageMessage>
  )
}
