import { SITE } from '#/lib/site'

export function SiteFooter() {
  return (
    <footer className="border-t">
      <p className="mx-auto max-w-5xl px-4 py-6 text-sm text-muted-foreground sm:px-6">
        {SITE.name} is in early development.
      </p>
    </footer>
  )
}
