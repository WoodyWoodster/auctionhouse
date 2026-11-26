import { Link } from '@tanstack/react-router'
import { ScrollRow } from '#/components/browse/ScrollRow'
import { Button } from '#/components/ui/button'
import type { Category } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'

interface SubcategoryLinksProps {
  parentName: string
  categories: readonly Category[]
}

export function SubcategoryLinks({
  parentName,
  categories,
}: SubcategoryLinksProps) {
  if (categories.length === 0) {
    return null
  }

  return (
    <nav aria-label={`Categories in ${parentName}`}>
      <ScrollRow>
        {categories.map((category) => (
          <li key={category.id} className="shrink-0">
            <Button asChild variant="outline" size="sm">
              <Link to={ROUTES.category} params={{ _splat: category.id }}>
                {category.name}
              </Link>
            </Button>
          </li>
        ))}
      </ScrollRow>
    </nav>
  )
}
