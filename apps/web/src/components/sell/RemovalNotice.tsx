export function RemovalNotice({ reason }: { reason: string }) {
  return (
    <div className="rounded-md border border-l-4 border-l-tag bg-muted/40 p-4">
      <p className="font-display text-lg font-bold">Removed by Auctionhouse</p>
      <p className="mt-1 max-w-prose text-sm">
        Staff took this listing off sale. It can no longer be bought or
        edited.
      </p>
      <p className="mt-3 text-sm text-muted-foreground">Statement of reasons</p>
      <blockquote className="mt-1 max-w-prose border-l-2 pl-3 text-sm break-words whitespace-pre-wrap">
        {reason}
      </blockquote>
    </div>
  )
}
