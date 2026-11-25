import type { HoldDetails } from '#/lib/marketplace/fulfilment'

export function HoldNotice({ hold }: { hold: HoldDetails }) {
  return (
    <div className="rounded-md border border-l-4 border-l-tag bg-muted/40 p-4">
      <p className="font-display text-lg font-bold">{hold.title}</p>
      <p className="mt-1 max-w-prose text-sm">{hold.summary}</p>
      {hold.description === null ? null : (
        <>
          <p className="mt-3 text-sm text-muted-foreground">
            {hold.descriptionLabel}
          </p>
          <blockquote className="mt-1 max-w-prose border-l-2 pl-3 text-sm break-words whitespace-pre-wrap">
            {hold.description}
          </blockquote>
        </>
      )}
    </div>
  )
}
