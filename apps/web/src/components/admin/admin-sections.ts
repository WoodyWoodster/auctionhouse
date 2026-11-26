import type { AdminConsole } from '@auctionhouse/api-client'

export const ADMIN_SECTION = {
  reports: 'reports',
  payouts: 'payouts',
  flaggedMessages: 'flagged-messages',
  accounts: 'accounts',
  tax: 'tax',
  sellerDebts: 'seller-debts',
  reconciliation: 'reconciliation',
  conversion: 'conversion',
} as const
export type AdminSectionId = (typeof ADMIN_SECTION)[keyof typeof ADMIN_SECTION]

export const ADMIN_SECTION_ORDER: readonly AdminSectionId[] = [
  ADMIN_SECTION.reports,
  ADMIN_SECTION.payouts,
  ADMIN_SECTION.flaggedMessages,
  ADMIN_SECTION.accounts,
  ADMIN_SECTION.tax,
  ADMIN_SECTION.sellerDebts,
  ADMIN_SECTION.reconciliation,
  ADMIN_SECTION.conversion,
]

export const ADMIN_SECTION_LABEL: Record<AdminSectionId, string> = {
  [ADMIN_SECTION.reports]: 'Open reports',
  [ADMIN_SECTION.payouts]: 'Payouts on hold',
  [ADMIN_SECTION.flaggedMessages]: 'Flagged messages',
  [ADMIN_SECTION.accounts]: 'Accounts to review',
  [ADMIN_SECTION.tax]: 'Tax exposure',
  [ADMIN_SECTION.sellerDebts]: 'Seller debts',
  [ADMIN_SECTION.reconciliation]: 'Reconciliation',
  [ADMIN_SECTION.conversion]: 'Conversion',
}

export type AdminCounts = Record<AdminSectionId, number | null>

export function adminCounts(admin: AdminConsole): AdminCounts {
  return {
    [ADMIN_SECTION.reports]: admin.reports.length,
    [ADMIN_SECTION.payouts]: admin.heldPayouts.length,
    [ADMIN_SECTION.flaggedMessages]: admin.flaggedMessages.filter(
      (message) => message.held,
    ).length,
    [ADMIN_SECTION.accounts]: admin.accountsToReview.filter(
      (account) => account.suspension === null,
    ).length,
    [ADMIN_SECTION.tax]: admin.taxJurisdictions.filter(
      (jurisdiction) => jurisdiction.nearingThreshold,
    ).length,
    [ADMIN_SECTION.sellerDebts]: admin.sellerDebts.length,
    [ADMIN_SECTION.reconciliation]: admin.reconciliationRuns.filter(
      (run) => run.driftCount > 0,
    ).length,
    [ADMIN_SECTION.conversion]: null,
  }
}

const DECISION_SECTIONS: readonly AdminSectionId[] = [
  ADMIN_SECTION.reports,
  ADMIN_SECTION.payouts,
  ADMIN_SECTION.flaggedMessages,
  ADMIN_SECTION.accounts,
]

export function decisionSummary(counts: AdminCounts): string {
  const waiting = DECISION_SECTIONS.reduce(
    (total, id) => total + (counts[id] ?? 0),
    0,
  )
  if (waiting === 0) {
    return 'Nothing is waiting for a decision.'
  }
  return waiting === 1
    ? '1 item is waiting for a decision.'
    : `${waiting} items are waiting for a decision.`
}
