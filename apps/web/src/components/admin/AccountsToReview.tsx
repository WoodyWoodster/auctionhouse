import { STRIKES_BEFORE_REVIEW, STRIKE_WINDOW_DAYS } from '@auctionhouse/domain'
import type { AccountToReview } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'
import { AdminSection } from './AdminSection'
import { AdminTable, CELL_CLASS, NUMBER_CELL_CLASS } from './AdminTable'
import { ADMIN_SECTION } from './admin-sections'

const COLUMNS = [
  { label: 'Account' },
  { label: 'Held messages', isNumber: true },
  { label: 'Removed listings', isNumber: true },
] as const

const RULE = `${STRIKES_BEFORE_REVIEW} or more held messages or automatically removed listings in the last ${STRIKE_WINDOW_DAYS} days`

interface AccountsToReviewProps {
  accounts: readonly AccountToReview[]
  count: number
}

export function AccountsToReview({ accounts, count }: AccountsToReviewProps) {
  return (
    <AdminSection
      id={ADMIN_SECTION.accounts}
      count={count}
      summary={
        accounts.length === 0
          ? `No accounts have ${RULE}.`
          : `Accounts with ${RULE}. Nothing is done to them automatically.`
      }
    >
      {accounts.length === 0 ? null : (
        <AdminTable caption="Accounts to review" columns={COLUMNS}>
          {accounts.map((account) => (
            <tr key={account.userId}>
              <th scope="row" className={cn(CELL_CLASS, 'text-left font-medium')}>
                {account.name}
              </th>
              <td className={NUMBER_CELL_CLASS}>{account.heldMessages}</td>
              <td className={NUMBER_CELL_CLASS}>{account.removedListings}</td>
            </tr>
          ))}
        </AdminTable>
      )}
    </AdminSection>
  )
}
