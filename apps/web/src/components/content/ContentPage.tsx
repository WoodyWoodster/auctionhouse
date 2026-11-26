import type { ReactNode } from 'react'
import { CONTAINER_CLASS } from '#/lib/layout'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import { ContentContents, ContentContentsRail } from './ContentContents'
import { ContentHeader } from './ContentHeader'
import { ContentNav } from './ContentNav'
import { ContentSection } from './ContentSection'
import { DraftNotice } from './DraftNotice'
import { MorePages } from './MorePages'
import {
  type ContentPageSummary,
  type ContentSectionDef,
} from './content-pages'

interface ContentPageProps {
  page: ContentPageSummary
  lede: ReactNode
  sections: readonly ContentSectionDef[]
  intro?: ReactNode
  isNumbered?: boolean
  showsContentsOpen?: boolean
}

export function ContentPage({
  page,
  lede,
  sections,
  intro,
  isNumbered = false,
  showsContentsOpen = false,
}: ContentPageProps) {
  return (
    <main className={cn(CONTAINER_CLASS, 'flex-1 py-8 sm:py-12')}>
      <div className="grid gap-x-12 lg:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[13rem_minmax(0,1fr)_13rem]">
        <ContentNav className="hidden lg:block" />
        <article className="min-w-0 max-w-prose">
          <ContentHeader
            title={page.title}
            lede={lede}
            showsAreaLink={page.path !== ROUTES.help}
            isDraft={page.isDraft}
          />
          {page.isDraft ? <DraftNotice className="mt-6" /> : null}
          {intro === undefined ? null : (
            <div className="mt-6 border-b pb-6">{intro}</div>
          )}
          <ContentContents
            sections={sections}
            isNumbered={isNumbered}
            isOpen={showsContentsOpen}
            className="mt-6 xl:hidden"
          />
          {sections.map((section, index) => (
            <ContentSection
              key={section.id}
              section={section}
              index={index}
              isNumbered={isNumbered}
            />
          ))}
          <MorePages current={page.path} className="mt-12 lg:hidden" />
        </article>
        <ContentContentsRail
          sections={sections}
          isNumbered={isNumbered}
          className="hidden xl:block"
        />
      </div>
    </main>
  )
}
