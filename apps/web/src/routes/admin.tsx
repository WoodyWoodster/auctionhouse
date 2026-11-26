import { createFileRoute, notFound } from '@tanstack/react-router'
import { AccountsToReview } from '#/components/admin/AccountsToReview'
import { AdminNav } from '#/components/admin/AdminNav'
import {
  ADMIN_SECTION,
  adminCounts,
  decisionSummary,
} from '#/components/admin/admin-sections'
import { FlaggedMessages } from '#/components/admin/FlaggedMessages'
import { FunnelTable } from '#/components/admin/FunnelTable'
import { HeldPayouts } from '#/components/admin/HeldPayouts'
import { ReconciliationRuns } from '#/components/admin/ReconciliationRuns'
import { ReportQueue } from '#/components/admin/ReportQueue'
import { SellerDebts } from '#/components/admin/SellerDebts'
import { TaxExposureTable } from '#/components/admin/TaxExposureTable'
import { ErrorPage } from '#/components/site/PageMessage'
import { StaleNotice } from '#/components/site/StaleNotice'
import { CONTAINER_CLASS, PAGE_TITLE_CLASS } from '#/lib/layout'
import { getAdminConsole } from '#/lib/marketplace/admin.functions'
import { keepOnFailedRefresh, useLastLoaded } from '#/lib/refresh'
import { ROUTES, pageTitle } from '#/lib/site'
import { cn } from '#/lib/utils'

export const Route = createFileRoute('/admin')({
  head: () => ({
    meta: [
      { title: pageTitle('Admin') },
      { name: 'robots', content: 'noindex' },
    ],
  }),
  loader: ({ cause }) =>
    keepOnFailedRefresh(cause, async () => {
      const page = await getAdminConsole()
      if (page === null) {
        throw notFound()
      }
      return page
    }),
  component: AdminPage,
})

function AdminPage() {
  const loaded = Route.useLoaderData()
  const admin = useLastLoaded(loaded, ROUTES.admin)

  if (admin.value === null) {
    return <ErrorPage />
  }

  const counts = adminCounts(admin.value)

  return (
    <main className={cn(CONTAINER_CLASS, 'flex-1 py-6 type-ui lg:py-8')}>
      <h1 className={PAGE_TITLE_CLASS}>Admin</h1>
      <p className="mt-1 text-muted-foreground tabular-nums">
        {decisionSummary(counts)}
      </p>
      <StaleNotice isStale={admin.isStale} />
      <div className="mt-4 flex flex-col gap-6 lg:mt-6 lg:grid lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-10">
        <AdminNav counts={counts} />
        <div className="flex min-w-0 flex-col gap-10">
          <ReportQueue
            reports={admin.value.reports}
            count={counts[ADMIN_SECTION.reports] ?? 0}
          />
          <HeldPayouts
            payouts={admin.value.heldPayouts}
            count={counts[ADMIN_SECTION.payouts] ?? 0}
          />
          <FlaggedMessages
            messages={admin.value.flaggedMessages}
            count={counts[ADMIN_SECTION.flaggedMessages] ?? 0}
          />
          <AccountsToReview
            accounts={admin.value.accountsToReview}
            count={counts[ADMIN_SECTION.accounts] ?? 0}
          />
          <TaxExposureTable
            jurisdictions={admin.value.taxJurisdictions}
            count={counts[ADMIN_SECTION.tax] ?? 0}
          />
          <SellerDebts
            debts={admin.value.sellerDebts}
            count={counts[ADMIN_SECTION.sellerDebts] ?? 0}
          />
          <ReconciliationRuns
            runs={admin.value.reconciliationRuns}
            count={counts[ADMIN_SECTION.reconciliation] ?? 0}
          />
          <FunnelTable funnel={admin.value.funnel} />
        </div>
      </div>
    </main>
  )
}
