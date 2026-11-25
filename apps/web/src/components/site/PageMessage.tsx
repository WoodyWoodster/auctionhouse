import { Link } from '@tanstack/react-router'
import { CompassIcon, type LucideIcon, RotateCwIcon, UnplugIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '#/components/ui/button'
import { CONTAINER_CLASS } from '#/lib/layout'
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
    <main className={cn(CONTAINER_CLASS, 'flex-1 py-12 sm:py-20')}>
      <div className="flex max-w-xl flex-col items-start gap-5">
        <span
          aria-hidden="true"
          className="flex size-14 items-center justify-center rounded-full bg-tag-soft text-tag-foreground dark:text-tag"
        >
          <Icon className="size-7" />
        </span>
        <div>
          <h1 className="font-display text-3xl leading-[1.1] font-bold tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 max-w-md text-lg text-muted-foreground">
            {children}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {action}
          <Button
            asChild
            variant={action === undefined ? 'default' : 'outline'}
            size="lg"
            className="h-12 px-6 text-base"
          >
            <Link to={ROUTES.home}>Browse listings</Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-12 px-6 text-base">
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
        <Button
          size="lg"
          onClick={() => window.location.reload()}
          className="h-12 px-6 text-base"
        >
          <RotateCwIcon aria-hidden="true" />
          Try again
        </Button>
      }
    >
      Something went wrong on our side. Try again in a moment.
    </PageMessage>
  )
}
