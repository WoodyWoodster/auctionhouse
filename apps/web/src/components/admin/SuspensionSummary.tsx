import { formatDate, formatDateTime } from '@auctionhouse/api-client'
import type {
  AccountSuspension,
  AccountToReview,
} from '@auctionhouse/api-client'
import { STATUS_TONE, StatusBadge } from '#/components/marketplace/StatusBadge'
import { cn } from '#/lib/utils'
import { QUOTE_CLASS, SECONDARY_TEXT_CLASS } from './AdminTable'

function PastSuspension({ suspension }: { suspension: AccountSuspension }) {
  return (
    <li>
      {formatDate(suspension.suspendedAt)} by {suspension.suspendedByName}:{' '}
      {suspension.statementOfReasons}
      {suspension.liftedAt === null ? null : (
        <span className="block">
          Lifted {formatDate(suspension.liftedAt)} by {suspension.liftedByName}
          : {suspension.liftNote}
        </span>
      )}
    </li>
  )
}

export function SuspensionSummary({ account }: { account: AccountToReview }) {
  const { suspension, pastSuspensions } = account

  return (
    <>
      {suspension === null ? (
        <span className={SECONDARY_TEXT_CLASS}>Not suspended</span>
      ) : (
        <>
          <StatusBadge label="Suspended" tone={STATUS_TONE.danger} />
          <span className={cn(SECONDARY_TEXT_CLASS, 'mt-1 block')}>
            By {suspension.suspendedByName} on{' '}
            {formatDateTime(suspension.suspendedAt)}
          </span>
          <blockquote className={cn(QUOTE_CLASS, 'mt-2')}>
            {suspension.statementOfReasons}
          </blockquote>
        </>
      )}
      {pastSuspensions.length === 0 ? null : (
        <div className={cn(SECONDARY_TEXT_CLASS, 'mt-2 max-w-prose')}>
          <p className="font-medium">Earlier suspensions</p>
          <ul className="mt-1 flex flex-col gap-1 break-words">
            {pastSuspensions.map((past) => (
              <PastSuspension key={past.id} suspension={past} />
            ))}
          </ul>
        </div>
      )}
    </>
  )
}
