import { Link } from '@tanstack/react-router'
import { ArrowRightIcon } from 'lucide-react'
import type { HomeShelf } from '#/lib/marketplace/home-view'
import { ROUTES } from '#/lib/site'
import { ListingRows } from './ListingRows'
import { SEE_ALL_LINK_CLASS, SectionHeader } from './SectionHeader'

export function DepartmentShelf({ shelf }: { shelf: HomeShelf }) {
  const headingId = `shelf-${shelf.vertical.id}-heading`

  return (
    <section aria-labelledby={headingId}>
      <SectionHeader id={headingId} title={shelf.vertical.name}>
        <Link
          to={ROUTES.category}
          params={{ _splat: shelf.vertical.id }}
          className={SEE_ALL_LINK_CLASS}
        >
          See all
          <span className="sr-only"> in {shelf.vertical.name}</span>
          <ArrowRightIcon aria-hidden="true" className="size-4" />
        </Link>
      </SectionHeader>
      <ListingRows listings={shelf.listings} rows="shelf" />
    </section>
  )
}
