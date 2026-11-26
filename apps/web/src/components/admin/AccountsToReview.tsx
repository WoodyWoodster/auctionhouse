import { STRIKES_BEFORE_REVIEW, STRIKE_WINDOW_DAYS } from '@auctionhouse/domain'
import type { AccountToReview } from '@auctionhouse/api-client'
import { AdminSection } from './AdminSection'

function summary(count: number): string {
  const rule = `${STRIKES_BEFORE_REVIEW} or more held messages or automatically removed listings in the last ${STRIKE_WINDOW_DAYS} days`
  return count === 0
    ? `No accounts have ${rule}.`
    : `Accounts with ${rule}. Nothing is done to them automatically.`
}

function plural(count: number, one: string, many: string): string {
  return count === 1 ? `1 ${one}` : `${count} ${many}`
}

export function AccountsToReview({
  accounts,
}: {
  accounts: readonly AccountToReview[]
}) {
  return (
    <AdminSection title="Accounts to review" summary={summary(accounts.length)}>
      {accounts.length === 0 ? null : (
        <ul className="rounded-md border">
          {accounts.map((account) => (
            <li
              key={account.userId}
              className="flex flex-wrap items-baseline gap-x-6 gap-y-1 border-b p-3 text-sm last:border-b-0"
            >
              <span className="font-bold">{account.name}</span>
              <span className="tabular-nums">
                {plural(account.heldMessages, 'held message', 'held messages')}
              </span>
              <span className="tabular-nums">
                {plural(
                  account.removedListings,
                  'removed listing',
                  'removed listings',
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </AdminSection>
  )
}
