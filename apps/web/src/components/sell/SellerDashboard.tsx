import { TRADER_STATUS_LABEL } from '@auctionhouse/api-client'
import { Link } from '@tanstack/react-router'
import { PlusIcon } from 'lucide-react'
import type { SellDashboardPage } from '#/components/sell-landing/sell-page'
import { Button } from '#/components/ui/button'
import {
  SELL_ANCHOR,
  SELLER_NEXT_STEP,
  describeSellerSetup,
} from '#/lib/marketplace/seller-setup'
import { ROUTES } from '#/lib/site'
import { NewListingForm } from './NewListingForm'
import { PayoutStatus } from './PayoutStatus'
import { summariseSelling } from './sale-summary'
import { SellerDebtNotice } from './SellerDebtNotice'
import { SellerListings } from './SellerListings'
import { SellerNextStep } from './SellerNextStep'
import { SellerPageHeader } from './SellerPageHeader'
import { SellerShell } from './SellerShell'
import { SellerStats } from './SellerStats'

export function SellerDashboard({ page }: { page: SellDashboardPage }) {
  const { seller, listings, catalogue, shippingProfiles, sales } = page
  const setup = describeSellerSetup(seller, listings)
  const hasListings = listings.length > 0

  return (
    <SellerShell>
      <SellerPageHeader
        title={seller.displayName}
        description={`Selling as ${TRADER_STATUS_LABEL[seller.traderStatus].toLowerCase()}`}
        actions={
          <>
            <Button asChild variant="outline">
              <Link to={ROUTES.shop} params={{ id: seller.id }}>
                View shop
              </Link>
            </Button>
            {hasListings ? (
              <Button asChild variant="brand">
                <a href={`#${SELL_ANCHOR.newListing}`}>
                  <PlusIcon aria-hidden="true" />
                  New listing
                </a>
              </Button>
            ) : null}
          </>
        }
      />
      <SellerDebtNotice debts={seller.debts} />
      {setup.next === SELLER_NEXT_STEP.none ? null : (
        <SellerNextStep seller={seller} setup={setup} next={setup.next} />
      )}
      <SellerStats summary={summariseSelling(listings, sales)} />
      {setup.next === SELLER_NEXT_STEP.none ? <PayoutStatus /> : null}
      {hasListings ? <SellerListings listings={listings} /> : null}
      <NewListingForm
        catalogue={catalogue}
        shippingProfiles={shippingProfiles}
        isFirst={!hasListings}
        className="w-full max-w-2xl"
      />
    </SellerShell>
  )
}
