import { MAIN_CONTENT_ID } from './shell-layout'

export function SkipLink() {
  return (
    <a
      href={`#${MAIN_CONTENT_ID}`}
      className="fixed top-2 left-2 z-50 inline-flex min-h-11 -translate-y-16 items-center rounded-md bg-primary px-4 type-ui font-medium text-primary-foreground focus-visible:translate-y-0"
    >
      Skip to main content
    </a>
  )
}
