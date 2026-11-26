import { Badge } from '#/components/ui/badge'

export const STATUS_TONE = {
  neutral: 'outline',
  solid: 'solid',
  success: 'success',
  warning: 'warning',
  danger: 'destructive',
  info: 'info',
} as const
export type StatusTone = (typeof STATUS_TONE)[keyof typeof STATUS_TONE]

interface StatusBadgeProps {
  label: string
  tone?: StatusTone
}

export function StatusBadge({
  label,
  tone = STATUS_TONE.neutral,
}: StatusBadgeProps) {
  return (
    <Badge variant={tone} className="max-w-full py-0.5 whitespace-normal">
      {label}
    </Badge>
  )
}
