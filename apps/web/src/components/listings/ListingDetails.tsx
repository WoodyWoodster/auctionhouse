import type { ListingDetail } from '@auctionhouse/api-client'
import { SECTION_TITLE_CLASS } from '#/lib/layout'

interface ListingDetailsProps {
  conditionLabel: string
  details: readonly ListingDetail[]
}

const HEADING_ID = 'details-heading'
const ROW_CLASS =
  'grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 py-3 type-ui'

export function ListingDetails({
  conditionLabel,
  details,
}: ListingDetailsProps) {
  return (
    <section aria-labelledby={HEADING_ID}>
      <h2 id={HEADING_ID} className={SECTION_TITLE_CLASS}>
        Item details
      </h2>
      <dl className="mt-3 divide-y border-y">
        <div className={ROW_CLASS}>
          <dt className="text-muted-foreground">Condition</dt>
          <dd>{conditionLabel}</dd>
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
