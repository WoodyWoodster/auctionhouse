import { STRIKES_BEFORE_REVIEW, STRIKE_WINDOW_DAYS } from '@auctionhouse/domain'
import type { AccountToReview } from '@auctionhouse/api-client'
import { useState } from 'react'
import { useAnnouncement } from '#/lib/forms/use-announcement'
import { ACCOUNT_COLUMNS, AccountRow } from './AccountRow'
import { AdminSection } from './AdminSection'
import { AdminTable } from './AdminTable'
import { ADMIN_SECTION } from './admin-sections'
import { FindAccountForm } from './FindAccountForm'

const RULE = `${STRIKES_BEFORE_REVIEW} or more held messages or automatically removed listings in the last ${STRIKE_WINDOW_DAYS} days`
const SUMMARY = `Accounts with ${RULE}, and every suspended account. Nothing is done to them automatically.`
const EMPTY_SUMMARY = `No accounts have ${RULE}, and none are suspended.`

interface AccountsToReviewProps {
  accounts: readonly AccountToReview[]
  count: number
}

function withFound(
  accounts: readonly AccountToReview[],
  found: AccountToReview | null,
): readonly AccountToReview[] {
  const isListed =
    found === null ||
    accounts.some((account) => account.userId === found.userId)
  return isListed ? accounts : [found, ...accounts]
}

export function AccountsToReview({ accounts, count }: AccountsToReviewProps) {
  const notice = useAnnouncement<HTMLParagraphElement>()
  const [found, setFound] = useState<AccountToReview | null>(null)
  const rows = withFound(accounts, found)

  function resolved(message: string) {
    setFound(null)
    notice.announce(message)
  }

  return (
    <AdminSection
      id={ADMIN_SECTION.accounts}
      count={count}
      summary={accounts.length === 0 ? EMPTY_SUMMARY : SUMMARY}
      notice={notice.message}
      noticeRef={notice.targetRef}
    >
      <FindAccountForm onFound={setFound} />
      {rows.length === 0 ? null : (
        <AdminTable
          caption="Accounts to review"
          columns={ACCOUNT_COLUMNS}
          className="min-w-3xl"
        >
          {rows.map((account) => (
            <AccountRow
              key={account.userId}
              account={account}
              onResolved={resolved}
            />
          ))}
        </AdminTable>
      )}
    </AdminSection>
  )
}
