import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  type LucideIcon,
  TriangleAlertIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'

export const CALLOUT_TONE = {
  neutral: 'default',
  info: 'info',
  success: 'success',
  warning: 'warning',
  danger: 'destructive',
} as const
export type CalloutTone = (typeof CALLOUT_TONE)[keyof typeof CALLOUT_TONE]

const TONE_ICON: Record<CalloutTone, LucideIcon> = {
  [CALLOUT_TONE.neutral]: InfoIcon,
  [CALLOUT_TONE.info]: InfoIcon,
  [CALLOUT_TONE.success]: CircleCheckIcon,
  [CALLOUT_TONE.warning]: TriangleAlertIcon,
  [CALLOUT_TONE.danger]: CircleAlertIcon,
}

const CALLOUT_ROLE = { note: 'note', status: 'status', alert: 'alert' } as const

interface CalloutProps {
  tone?: CalloutTone
  title?: string
  icon?: LucideIcon
  role?: keyof typeof CALLOUT_ROLE
  className?: string
  children?: ReactNode
}

export function Callout({
  tone = CALLOUT_TONE.neutral,
  title,
  icon: Icon = TONE_ICON[tone],
  role = CALLOUT_ROLE.note,
  className,
  children,
}: CalloutProps) {
  return (
    <Alert variant={tone} role={role} className={className}>
      <Icon aria-hidden="true" />
      {title === undefined ? null : <AlertTitle>{title}</AlertTitle>}
      {children === undefined ? null : (
        <AlertDescription
          className={tone === CALLOUT_TONE.danger ? undefined : 'text-foreground'}
        >
          {children}
        </AlertDescription>
      )}
    </Alert>
  )
}
