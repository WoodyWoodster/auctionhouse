import type { HoldDetails } from '@auctionhouse/api-client'
import { CALLOUT_TONE, Callout } from '#/components/common/Callout'

export function HoldNotice({ hold }: { hold: HoldDetails }) {
  return (
    <Callout tone={CALLOUT_TONE.warning} title={hold.title}>
      <p className="max-w-prose">{hold.summary}</p>
      {hold.description === null ? null : (
        <>
          <p className="mt-3 text-muted-foreground">{hold.descriptionLabel}</p>
          <blockquote className="mt-1 max-w-prose border-l-2 border-border-strong pl-3 break-words whitespace-pre-wrap">
            {hold.description}
          </blockquote>
        </>
      )}
    </Callout>
  )
}
