import { Link } from '@tanstack/react-router'
import { Fragment } from 'react'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '#/components/ui/breadcrumb'
import type { Category, NavVertical } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'

const LINK_CLASS = 'inline-flex min-h-6 items-center'
const LIST_CLASS =
  'scrollbar-none flex-nowrap overflow-x-auto whitespace-nowrap sm:flex-wrap sm:overflow-visible sm:whitespace-normal'

interface CatalogueBreadcrumbProps {
  vertical: NavVertical
  trail: readonly Category[]
  endsOnCurrentPage: boolean
}

export function CatalogueBreadcrumb({
  vertical,
  trail,
  endsOnCurrentPage,
}: CatalogueBreadcrumbProps) {
  const steps = [vertical, ...trail]

  return (
    <Breadcrumb aria-label="Breadcrumb">
      <BreadcrumbList className={LIST_CLASS}>
        <BreadcrumbItem>
          <BreadcrumbLink asChild className={LINK_CLASS}>
            <Link to={ROUTES.home}>Home</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        {steps.map((step, index) => (
          <Fragment key={step.id}>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              {endsOnCurrentPage && index === steps.length - 1 ? (
                <BreadcrumbPage>{step.name}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink asChild className={LINK_CLASS}>
                  <Link to={ROUTES.category} params={{ _splat: step.id }}>
                    {step.name}
                  </Link>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
