import { Link } from '@tanstack/react-router'
import { ChevronRightIcon } from 'lucide-react'
import { Heading } from '#/components/common/Heading'
import {
  CONTENT_AREA_NAME,
  CONTENT_PAGES,
  type ContentRoute,
} from './content-pages'

const HEADING_ID = 'more-pages-heading'

interface MorePagesProps {
  current: ContentRoute
  className?: string
}

export function MorePages({ current, className }: MorePagesProps) {
  return (
    <nav aria-labelledby={HEADING_ID} className={className}>
      <Heading id={HEADING_ID} level={2} size="md">
        More {CONTENT_AREA_NAME.toLowerCase()}
      </Heading>
      <ul className="mt-4 border-b">
        {CONTENT_PAGES.filter((page) => page.path !== current).map((page) => (
          <li key={page.path} className="border-t">
            <Link
              to={page.path}
              className="group flex min-h-14 items-center justify-between gap-4 rounded-sm py-3"
            >
              <span>
                <span className="block font-medium underline-offset-4 group-hover:underline">
                  {page.title}
                </span>
                <span className="block type-ui text-muted-foreground">
                  {page.summary}
                </span>
              </span>
              <ChevronRightIcon
                aria-hidden="true"
                className="size-5 shrink-0 text-muted-foreground"
              />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
