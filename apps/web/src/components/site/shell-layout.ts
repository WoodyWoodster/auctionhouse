import { useMatchRoute } from '@tanstack/react-router'
import { ROUTES } from '#/lib/site'

export const MAIN_CONTENT_ID = 'main-content'

export const SHELL_LAYOUT = {
  minimal: 'minimal',
  browse: 'browse',
  standard: 'standard',
} as const
export type ShellLayout = (typeof SHELL_LAYOUT)[keyof typeof SHELL_LAYOUT]

export function useShellLayout(): ShellLayout {
  const matchRoute = useMatchRoute()

  if (
    matchRoute({ to: ROUTES.signIn }) !== false ||
    matchRoute({ to: ROUTES.signUp }) !== false
  ) {
    return SHELL_LAYOUT.minimal
  }
  if (
    matchRoute({ to: ROUTES.home }) !== false ||
    matchRoute({ to: ROUTES.category }) !== false ||
    matchRoute({ to: ROUTES.search }) !== false
  ) {
    return SHELL_LAYOUT.browse
  }
  return SHELL_LAYOUT.standard
}
