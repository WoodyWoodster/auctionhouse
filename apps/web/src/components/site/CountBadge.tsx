import { cn } from '#/lib/utils'

interface CountBadgeProps {
  count: number
  className?: string
}

export function CountBadge({ count, className }: CountBadgeProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex h-4.5 min-w-4.5 shrink-0 items-center justify-center rounded-full bg-primary px-1 type-caption leading-none font-semibold text-primary-foreground',
        className,
      )}
    >
      {count}
    </span>
  )
}
