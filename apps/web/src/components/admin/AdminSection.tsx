import { type ReactNode, type Ref, useId } from 'react'
import { ADMIN_SECTION_LABEL, type AdminSectionId } from './admin-sections'
import { SectionCount } from './SectionCount'

interface AdminSectionProps {
  id: AdminSectionId
  count: number | null
  countNote?: string
  summary: string
  notice?: string | null
  noticeRef?: Ref<HTMLParagraphElement>
  children: ReactNode
}

export function AdminSection({
  id,
  count,
  countNote,
  summary,
  notice = null,
  noticeRef,
  children,
}: AdminSectionProps) {
  const headingId = useId()

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="flex scroll-mt-4 flex-col gap-3"
    >
      <div className="flex flex-col gap-1">
        <h2 id={headingId} className="flex items-center gap-2 type-title-sm">
          {ADMIN_SECTION_LABEL[id]}
          {count === null ? null : (
            <SectionCount count={count} note={countNote} />
          )}
        </h2>
        <p className="max-w-3xl type-small text-muted-foreground">
          {summary}
        </p>
      </div>
      <p
        ref={noticeRef}
        tabIndex={-1}
        role="status"
        className="rounded-md border bg-surface px-3 py-2 font-medium empty:hidden"
      >
        {notice}
      </p>
      {children}
    </section>
  )
}
