import { useAnnouncement } from '#/lib/forms/use-announcement'
import type { HeldPayout } from '@auctionhouse/api-client'
import { AdminSection } from './AdminSection'
import { AdminTable } from './AdminTable'
import { ADMIN_SECTION } from './admin-sections'
import { HELD_PAYOUT_COLUMNS, HeldPayoutRow } from './HeldPayoutRow'

const SUMMARY =
  'Held because the buyer reported a problem, or because the payout fell due while the seller was suspended. Refunding and releasing both move money and cannot be undone.'
const EMPTY_SUMMARY =
  'No payouts are held for a reported problem or a suspended seller.'

interface HeldPayoutsProps {
  payouts: readonly HeldPayout[]
  count: number
}

export function HeldPayouts({ payouts, count }: HeldPayoutsProps) {
  const notice = useAnnouncement<HTMLParagraphElement>()

  return (
    <AdminSection
      id={ADMIN_SECTION.payouts}
      count={count}
      summary={payouts.length === 0 ? EMPTY_SUMMARY : SUMMARY}
      notice={notice.message}
      noticeRef={notice.targetRef}
    >
      {payouts.length === 0 ? null : (
        <AdminTable
          caption="Payouts on hold"
          columns={HELD_PAYOUT_COLUMNS}
          className="min-w-3xl"
        >
          {payouts.map((payout) => (
            <HeldPayoutRow
              key={payout.subOrderId}
              payout={payout}
              onResolved={notice.announce}
            />
          ))}
        </AdminTable>
      )}
    </AdminSection>
  )
}
