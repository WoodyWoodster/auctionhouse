import { CALLOUT_TONE, Callout } from '#/components/common/Callout'
import { AppealRemoval } from './AppealRemoval'

export function RemovalNotice({
  listingId,
  reason,
}: {
  listingId: string
  reason: string
}) {
  return (
    <Callout
      tone={CALLOUT_TONE.warning}
      title="Removed by Krimsy"
      className="max-w-2xl bg-card"
    >
      <p>
        This listing was taken off sale. It can no longer be bought or edited.
      </p>
      <p className="type-caption text-muted-foreground">Statement of reasons</p>
      <blockquote className="-mt-2 mb-3 border-l-2 border-border-strong pl-3 break-words whitespace-pre-wrap">
        {reason}
      </blockquote>
      <AppealRemoval listingId={listingId} />
    </Callout>
  )
}
