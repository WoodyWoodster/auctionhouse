import { useRouterState } from '@tanstack/react-router'

export function NavigationProgress() {
  const isLoading = useRouterState({ select: (state) => state.isLoading })

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden"
    >
      {isLoading ? (
        <div className="h-full w-1/3 animate-progress bg-primary" />
      ) : null}
    </div>
  )
}
