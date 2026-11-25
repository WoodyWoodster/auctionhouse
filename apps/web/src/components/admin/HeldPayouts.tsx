import { useAnnouncement } from '#/lib/forms/use-announcement'
import type { HeldPayout } from '@auctionhouse/api-client'
import { AdminSection } from './AdminSection'
import { HeldPayoutCard } from './HeldPayoutCard'

function summary(count: number): string {
  return count === 1 ? '1 payout on hold' : `${count} payouts on hold`
}

export function HeldPayouts({ payouts }: { payouts: readonly HeldPayout[] }) {
  const notice = useAnnouncement<HTMLParagraphElement>()

  return (
    <AdminSection
      title="Payouts on hold"
      summary={`${summary(payouts.length)} because the buyer reported a problem. Refunding and releasing both move money and cannot be undone.`}
      notice={notice.message}
      noticeRef={notice.targetRef}
    >
      {payouts.length === 0 ? null : (
        <ul className="rounded-md border">
          {payouts.map((payout) => (
            <HeldPayoutCard
              key={payout.subOrderId}
              payout={payout}
              onResolved={notice.announce}
            />
          ))}
        </ul>
      )}
    </AdminSection>
  )
}
