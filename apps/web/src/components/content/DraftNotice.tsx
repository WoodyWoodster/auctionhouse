import { CALLOUT_TONE, Callout } from '#/components/common/Callout'
import { SITE } from '#/lib/site'

export function DraftNotice({ className }: { className?: string }) {
  return (
    <Callout
      tone={CALLOUT_TONE.warning}
      title="Draft, pending legal review"
      className={className}
    >
      <p>
        This page describes how {SITE.name} works today in plain language. It
        has not been reviewed by a lawyer and is not the final text. The parts
        still to be decided are listed at the end.
      </p>
    </Callout>
  )
}
