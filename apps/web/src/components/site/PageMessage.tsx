import { Link } from '@tanstack/react-router'
import { CompassIcon, type LucideIcon, RotateCwIcon, UnplugIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '#/components/ui/button'
import { CONTAINER_CLASS, PAGE_TITLE_CLASS } from '#/lib/layout'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'

interface PageMessageProps {
  title: string
  children: string
  icon?: LucideIcon
  action?: ReactNode
}

export function PageMessage({
  title,
  children,
  icon: Icon = CompassIcon,
  action,
}: PageMessageProps) {
  return (
    <main className={cn(CONTAINER_CLASS, 'flex-1 py-12 sm:py-16')}>
      <div className="flex max-w-xl flex-col items-start gap-5">
        <Icon
          aria-hidden="true"
          strokeWidth={1.5}
          className="size-6 text-muted-foreground"
        />
        <div>
          <h1 className={PAGE_TITLE_CLASS}>{title}</h1>
          <p className="mt-2 max-w-md text-muted-foreground">{children}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {action}
          <Button
            asChild
            variant={action === undefined ? 'default' : 'outline'}
          >
            <Link to={ROUTES.home}>Browse listings</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to={ROUTES.search}>Search everything</Link>
          </Button>
        </div>
      </div>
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
    <PageMessage
      title="This page could not load"
      icon={UnplugIcon}
      action={
        <Button onClick={() => window.location.reload()}>
          <RotateCwIcon aria-hidden="true" />
          Try again
        </Button>
      }
    >
      Something went wrong on our side. Try again in a moment.
    </PageMessage>
  )
}
