export function StaleNotice({ isStale }: { isStale: boolean }) {
  return (
    <p role="status" className="text-sm text-muted-foreground">
      {isStale
        ? 'This page could not refresh just now, so it may be missing recent changes. Reload the page to check again.'
        : null}
    </p>
  )
}
