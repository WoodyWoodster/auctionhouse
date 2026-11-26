import { createFileRoute } from '@tanstack/react-router'
import { SellerLanding } from '#/components/sell-landing/SellerLanding'
import { SELL_VIEW } from '#/components/sell-landing/sell-page'
import { getSellPage } from '#/components/sell-landing/sell-page.functions'
import { SELLER_TERMS } from '#/components/sell-landing/seller-terms'
import { SellerDashboard } from '#/components/sell/SellerDashboard'
import { SITE, pageTitle } from '#/lib/site'

const LANDING_TITLE = `Sell on ${SITE.name}`
const LANDING_DESCRIPTION = `Sell on ${SITE.name} for one ${SELLER_TERMS.feePercent} fee, with a ${SELLER_TERMS.feeMinimum} minimum per order. No listing fee, and buyers pay no fee. See how the fee compares and when you are paid.`
const DASHBOARD_TITLE = 'Your listings'

export const Route = createFileRoute('/sell/')({
  head: ({ loaderData }) =>
    loaderData?.view === SELL_VIEW.dashboard
      ? { meta: [{ title: pageTitle(DASHBOARD_TITLE) }] }
      : {
          meta: [
            { title: pageTitle(LANDING_TITLE) },
            { name: 'description', content: LANDING_DESCRIPTION },
          ],
        },
  loader: () => getSellPage(),
  component: SellPage,
})

function SellPage() {
  const page = Route.useLoaderData()

  return page.view === SELL_VIEW.dashboard ? (
    <SellerDashboard page={page} />
  ) : (
    <SellerLanding signedIn={page.signedIn} />
  )
}
