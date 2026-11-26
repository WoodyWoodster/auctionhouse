import type { ReactNode } from 'react'
import { SECTION_TITLE_CLASS } from '#/lib/layout'

export const SEE_ALL_LINK_CLASS =
  'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-sm type-ui font-medium text-foreground underline-offset-4 hover:underline sm:min-h-10'

interface SectionHeaderProps {
  id: string
  title: string
  children?: ReactNode
}

export function SectionHeader({ id, title, children }: SectionHeaderProps) {
  return (
    <div className="mb-2 flex min-h-11 items-center sm:mb-3 sm:min-h-10 justify-between gap-x-6">
      <h2 id={id} className={SECTION_TITLE_CLASS}>
        {title}
      </h2>
      {children}
    </div>
  )
}
