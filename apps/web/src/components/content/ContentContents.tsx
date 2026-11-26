import { ChevronDownIcon } from 'lucide-react'
import { cn } from '#/lib/utils'
import { type ContentSectionDef, sectionLabel } from './content-pages'

const CONTENTS_LABEL = 'On this page'

interface ContentContentsProps {
  sections: readonly ContentSectionDef[]
  isNumbered: boolean
  className?: string
}

interface InlineContentsProps extends ContentContentsProps {
  isOpen: boolean
}

function sectionHref(section: ContentSectionDef): string {
  return `#${section.id}`
}

export function ContentContents({
  sections,
  isNumbered,
  isOpen,
  className,
}: InlineContentsProps) {
  return (
    <nav aria-label={CONTENTS_LABEL} className={className}>
      <details open={isOpen} className="group rounded-lg border">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-lg px-4 font-medium [&::-webkit-details-marker]:hidden">
          {CONTENTS_LABEL}
          <ChevronDownIcon
            aria-hidden="true"
            className="size-5 shrink-0 text-muted-foreground group-open:rotate-180"
          />
        </summary>
        <ol className="border-t px-4 py-2">
          {sections.map((section, index) => (
            <li key={section.id}>
              <a
                href={sectionHref(section)}
                className="flex min-h-11 items-center rounded-sm type-ui text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
              >
                {sectionLabel(section, index, isNumbered)}
              </a>
            </li>
          ))}
        </ol>
      </details>
    </nav>
  )
}

export function ContentContentsRail({
  sections,
  isNumbered,
  className,
}: ContentContentsProps) {
  return (
    <nav
      aria-label={CONTENTS_LABEL}
      className={cn('sticky top-24 self-start', className)}
    >
      <p className="type-caption text-subtle">{CONTENTS_LABEL}</p>
      <ol className="mt-2">
        {sections.map((section, index) => (
          <li key={section.id}>
            <a
              href={sectionHref(section)}
              className="block rounded-sm py-1.5 type-small text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {sectionLabel(section, index, isNumbered)}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
