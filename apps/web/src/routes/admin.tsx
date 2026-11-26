import { createFileRoute, notFound } from '@tanstack/react-router'
import { AccountsToReview } from '#/components/admin/AccountsToReview'
import { FlaggedMessages } from '#/components/admin/FlaggedMessages'
import { FunnelTable } from '#/components/admin/FunnelTable'
import { HeldPayouts } from '#/components/admin/HeldPayouts'
import { ReconciliationRuns } from '#/components/admin/ReconciliationRuns'
import { ReportQueue } from '#/components/admin/ReportQueue'
import { TaxExposureTable } from '#/components/admin/TaxExposureTable'
import { ErrorPage } from '#/components/site/PageMessage'
import { StaleNotice } from '#/components/site/StaleNotice'
import { CONTAINER_CLASS } from '#/lib/layout'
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

  return (
    <main className={cn(CONTAINER_CLASS, 'flex flex-1 flex-col gap-10 py-8')}>
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">
          Admin
        </h1>
        <StaleNotice isStale={admin.isStale} />
      </div>
      <FunnelTable funnel={admin.value.funnel} />
      <ReportQueue reports={admin.value.reports} />
      <FlaggedMessages messages={admin.value.flaggedMessages} />
      <AccountsToReview accounts={admin.value.accountsToReview} />
      <HeldPayouts payouts={admin.value.heldPayouts} />
      <TaxExposureTable jurisdictions={admin.value.taxJurisdictions} />
      <ReconciliationRuns runs={admin.value.reconciliationRuns} />
    </main>
  )
}
