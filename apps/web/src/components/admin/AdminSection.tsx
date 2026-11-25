import { type ReactNode, type Ref, useId } from 'react'

interface AdminSectionProps {
  title: string
  summary: string
  notice?: string | null
  noticeRef?: Ref<HTMLParagraphElement>
  children: ReactNode
}

export function AdminSection({
  title,
  summary,
  notice = null,
  noticeRef,
  children,
}: AdminSectionProps) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <div>
        <h2 id={headingId} className="font-display text-xl font-bold">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground">{summary}</p>
      </div>
      <p
        ref={noticeRef}
        tabIndex={-1}
        role="status"
        className="rounded-sm text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {notice}
      </p>
      {children}
    </section>
  )
}
