import { Link } from '@tanstack/react-router'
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
      <ul className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <li key={category.id}>
            <Button asChild variant="outline" size="lg" className="h-11 rounded-full px-5">
              <Link to={ROUTES.category} params={{ _splat: category.id }}>
                {category.name}
              </Link>
            </Button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
