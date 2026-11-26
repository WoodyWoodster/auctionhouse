import { AppealRemoval } from './AppealRemoval'

export function RemovalNotice({
  listingId,
  reason,
}: {
  listingId: string
  reason: string
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-l-4 border-l-tag bg-tag-soft p-4">
      <div>
        <p className="font-display text-lg font-bold">Removed by Krimsy</p>
        <p className="mt-1 max-w-prose text-sm">
          This listing was taken off sale. It can no longer be bought or
          edited.
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          Statement of reasons
        </p>
        <blockquote className="mt-1 max-w-prose border-l-2 pl-3 text-sm break-words whitespace-pre-wrap">
          {reason}
        </blockquote>
      </div>
      <AppealRemoval listingId={listingId} />
    </div>
  )
}
