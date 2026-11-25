import { CONTAINER_CLASS } from '#/lib/layout'
import { SITE } from '#/lib/site'
import { cn } from '#/lib/utils'

export function SiteFooter() {
  return (
    <footer className="border-t">
      <p className={cn(CONTAINER_CLASS, 'py-6 text-sm text-muted-foreground')}>
        {SITE.name} is in early development.
      </p>
    </footer>
  )
}
