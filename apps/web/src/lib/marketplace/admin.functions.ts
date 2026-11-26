import { ReportStatus } from '@auctionhouse/domain'
import { createServerFn } from '@tanstack/react-start'
import { findAccount } from './account.server'
import { API_PATH } from '@auctionhouse/api-client'
import { findAuthed } from './api.server'
import {
  readAccountsToReviewBody,
  readFlaggedMessagesBody,
  readFunnelBody,
  readHeldPayoutsBody,
  readListingReportsBody,
  readReconciliationRunsBody,
  readSellersInDebtBody,
  readTaxJurisdictionsBody,
} from '@auctionhouse/api-client'
import type { AdminConsole } from '@auctionhouse/api-client'

const REPORT_STATUS_PARAM = 'status'

async function loadSection<Value>(
  path: string,
  read: (body: unknown) => Value,
): Promise<Value | null> {
  const section = await findAuthed(path, read)
  return section.signedIn ? section.value : null
}

export const getAdminConsole = createServerFn({ method: 'GET' }).handler(
  async (): Promise<AdminConsole | null> => {
    const account = await findAccount()
    if (account === null || !account.admin) {
      return null
    }
    const openReports = new URLSearchParams({
      [REPORT_STATUS_PARAM]: ReportStatus.Open,
    })
    const [
      reports,
      heldPayouts,
      taxJurisdictions,
      reconciliationRuns,
      funnel,
      flaggedMessages,
      accountsToReview,
      sellerDebts,
    ] = await Promise.all([
        loadSection(API_PATH.adminReports(openReports), readListingReportsBody),
        loadSection(API_PATH.heldSubOrders, readHeldPayoutsBody),
        loadSection(API_PATH.taxExposure, readTaxJurisdictionsBody),
        loadSection(API_PATH.reconciliation, readReconciliationRunsBody),
        loadSection(API_PATH.funnel, readFunnelBody),
        loadSection(API_PATH.flaggedMessages, readFlaggedMessagesBody),
        loadSection(API_PATH.accountsToReview, readAccountsToReviewBody),
        loadSection(API_PATH.sellerDebts, readSellersInDebtBody),
      ])
    if (
      reports === null ||
      heldPayouts === null ||
      taxJurisdictions === null ||
      reconciliationRuns === null ||
      funnel === null ||
      flaggedMessages === null ||
      accountsToReview === null ||
      sellerDebts === null
    ) {
      return null
    }
    return {
      reports,
      heldPayouts,
      taxJurisdictions,
      reconciliationRuns,
      funnel,
      flaggedMessages,
      accountsToReview,
      sellerDebts,
    }
  },
)
