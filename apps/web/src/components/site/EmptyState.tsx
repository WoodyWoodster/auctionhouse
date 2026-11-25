import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '#/lib/utils'

const TONE_CLASS = {
  primary: 'bg-primary-soft text-primary',
  tag: 'bg-tag-soft text-tag-foreground dark:text-tag',
} as const

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  children: ReactNode
  actions?: ReactNode
  tone?: keyof typeof TONE_CLASS
  className?: string
}

export function EmptyState({
  icon: Icon,
  title,
  children,
  actions,
  tone = 'primary',
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-start gap-4 rounded-2xl border border-dashed border-border-strong p-6 sm:p-10',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex size-12 items-center justify-center rounded-full',
          TONE_CLASS[tone],
        )}
      >
        <Icon className="size-6" />
      </span>
      <div className="max-w-md">
        <p className="font-display text-xl font-bold tracking-tight">{title}</p>
        <p className="mt-1 text-muted-foreground">{children}</p>
      </div>
      {actions === undefined ? null : (
        <div className="flex flex-wrap gap-3">{actions}</div>
      )}
    </div>
  )
}
