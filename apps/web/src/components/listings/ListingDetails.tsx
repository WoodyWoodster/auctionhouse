import type { ListingDetail } from '@auctionhouse/api-client'

interface ListingDetailsProps {
  conditionLabel: string
  conditionDescription: string | null
  details: readonly ListingDetail[]
}

const ROW_CLASS =
  'grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 py-3 text-[0.9375rem]'

export function ListingDetails({
  conditionLabel,
  conditionDescription,
  details,
}: ListingDetailsProps) {
  return (
    <section aria-labelledby="details-heading" className="max-w-prose">
      <h2
        id="details-heading"
        className="font-display text-xl font-bold tracking-tight"
      >
        Details
      </h2>
      <dl className="mt-3 divide-y border-y">
        <div className={ROW_CLASS}>
          <dt className="text-muted-foreground">Condition</dt>
          <dd>
            {conditionLabel}
            {conditionDescription === null ? null : (
              <span className="block text-sm text-muted-foreground">
                {conditionDescription}
              </span>
            )}
          </dd>
        </div>
        {details.map((detail) => (
          <div key={detail.key} className={ROW_CLASS}>
            <dt className="text-muted-foreground">{detail.label}</dt>
            <dd className="wrap-break-word">{detail.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
