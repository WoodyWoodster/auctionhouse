import { TEXT_LINK_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'

export const QUIET_ACTION_CLASS = cn(
  TEXT_LINK_CLASS,
  'inline-flex min-h-11 items-center type-ui disabled:opacity-50 sm:min-h-8',
)
