import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { PANEL_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'

const TITLE_ELEMENT = { p: 'p', h2: 'h2', h3: 'h3' } as const

interface EmptyStateProps {
  title: string
  titleAs?: keyof typeof TITLE_ELEMENT
  children: ReactNode
  icon?: LucideIcon
  actions?: ReactNode
  className?: string
}

export function EmptyState({
  title,
  titleAs = TITLE_ELEMENT.p,
  children,
  icon: Icon,
  actions,
  className,
}: EmptyStateProps) {
  const Title = TITLE_ELEMENT[titleAs]
  return (
    <div
      className={cn(
        PANEL_CLASS,
        'flex flex-col items-start gap-4 p-6 sm:p-8',
        className,
      )}
    >
      {Icon === undefined ? null : (
        <Icon
          aria-hidden="true"
          strokeWidth={1.5}
          className="size-6 text-muted-foreground"
        />
      )}
      <div className="max-w-md">
        <Title className="type-title-md">{title}</Title>
        <p className="mt-1 text-muted-foreground">{children}</p>
      </div>
      {actions === undefined ? null : (
        <div className="flex flex-wrap gap-3">{actions}</div>
      )}
    </div>
  )
}
