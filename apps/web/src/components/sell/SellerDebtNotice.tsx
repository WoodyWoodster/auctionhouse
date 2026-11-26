import { type SellerDebt, formatMoney } from '@auctionhouse/api-client'
import { CALLOUT_TONE, Callout } from '#/components/common/Callout'
import { SITE } from '#/lib/site'

const LOCALE = 'en'
const AMOUNT_LIST = new Intl.ListFormat(LOCALE, { type: 'conjunction' })

export function SellerDebtNotice({ debts }: { debts: readonly SellerDebt[] }) {
  if (debts.length === 0) {
    return null
  }
  const owed = AMOUNT_LIST.format(
    debts.map((debt) => formatMoney(debt.owedMinorUnits, debt.currency)),
  )

  return (
    <Callout
      tone={CALLOUT_TONE.warning}
      title={`You owe ${SITE.name} ${owed}`}
    >
      <p className="max-w-prose">
        A sale was refunded, or the buyer’s bank reversed their payment, after
        you had been paid for it, and the payout could not be taken back. This
        amount comes out of your next payouts until it is repaid. If a payout
        is smaller than what you still owe, all of it is kept.
      </p>
    </Callout>
  )
}
