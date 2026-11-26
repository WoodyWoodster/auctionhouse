import { Link } from '@tanstack/react-router'
import { cn } from '#/lib/utils'
import { CONTENT_AREA_NAME, CONTENT_PAGES } from './content-pages'

const LINK_CLASS =
  '-ml-px flex min-h-9 items-center border-l-2 border-transparent pl-4 type-ui text-muted-foreground transition-colors hover:text-foreground data-[status=active]:border-foreground data-[status=active]:font-medium data-[status=active]:text-foreground'

export function ContentNav({ className }: { className?: string }) {
  return (
    <nav
      aria-label={CONTENT_AREA_NAME}
      className={cn('sticky top-24 self-start', className)}
    >
      <p className="type-caption text-subtle">{CONTENT_AREA_NAME}</p>
      <ul className="mt-3 border-l">
        {CONTENT_PAGES.map((page) => (
          <li key={page.path}>
            <Link to={page.path} className={LINK_CLASS}>
              {page.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
