import { Badge } from '#/components/ui/badge'
import { cn } from '#/lib/utils'

interface StatusBadgeProps {
  label: string
  needsAction?: boolean
}

export function StatusBadge({ label, needsAction = false }: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        'h-auto max-w-full py-1 text-sm whitespace-normal',
        needsAction && 'border-transparent bg-tag text-tag-foreground',
      )}
    >
      {label}
    </Badge>
  )
}
