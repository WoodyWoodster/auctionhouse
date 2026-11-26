import { type Seller, TRADER_STATUS_LABEL } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { STATUS_TONE, StatusBadge } from '@/components/ui/status-badge'
import { listingsSummary, salesSummary } from '@/features/selling/seller-summary'
import { useSellerListings, useSellerSales } from '@/features/selling/selling'
import { APP_NAME } from '@/lib/brand'
import { WEB_PATH } from '@/lib/config'
import { LAYOUT, SPACE } from '@/theme/tokens'
import { AccountSection, NavRow, WebsiteRow } from './account-rows'

const SECTION_TITLE = 'Selling'
const WEBSITE_NOTE = `Creating listings, adding photos and payout setup happen on the ${APP_NAME} website for now. The website opens in your browser, where you may need to sign in again.`

function payoutLabel(seller: Seller): string {
  if (seller.payoutsActive) {
    return 'Payouts active'
  }
  return seller.hasStartedPayoutSetup
    ? 'Payout setup not finished'
    : 'Payouts not set up'
}

function payoutRowLabel(seller: Seller): string {
  if (seller.payoutsActive) {
    return 'Payout setup on the website'
  }
  return seller.hasStartedPayoutSetup
    ? 'Continue payout setup on the website'
    : 'Set up payouts on the website'
}

function WebsiteNote() {
  return (
    <AppText
      variant="small"
      tone="muted"
      style={{ paddingHorizontal: LAYOUT.gutter, paddingTop: SPACE.md }}
    >
      {WEBSITE_NOTE}
    </AppText>
  )
}

function SellerRows({ seller }: { seller: Seller }) {
  const listings = useSellerListings(true)
  const sales = useSellerSales(true)
  return (
    <>
      <NavRow
        icon="tag"
        label="Your listings"
        detail={listings.data === undefined ? undefined : listingsSummary(listings.data)}
        href="/selling/listings"
      />
      <NavRow
        icon="truck"
        label="Your sales"
        detail={sales.data === undefined ? undefined : salesSummary(sales.data)}
        href="/selling/sales"
      />
      <WebsiteRow
        icon="store"
        label="Create a listing on the website"
        path={WEB_PATH.sell}
      />
      <WebsiteRow
        icon="lock"
        label={payoutRowLabel(seller)}
        path={WEB_PATH.sellOnboarding}
      />
    </>
  )
}

export function SellingSection({ seller }: { seller: Seller | null }) {
  if (seller === null) {
    return (
      <View>
        <AccountSection title={SECTION_TITLE}>
          <WebsiteRow
            icon="store"
            label="Start selling on the website"
            detail="You do not have a seller profile yet"
            path={WEB_PATH.sell}
          />
        </AccountSection>
        <WebsiteNote />
      </View>
    )
  }
  return (
    <View>
      <AccountSection title={SECTION_TITLE}>
        <View
          style={{
            gap: SPACE.sm,
            paddingHorizontal: LAYOUT.gutter,
            paddingBottom: SPACE.lg,
          }}
        >
          <View style={{ gap: SPACE.xxs }}>
            <AppText weight="medium">{seller.displayName}</AppText>
            <AppText variant="small" tone="muted">
              {TRADER_STATUS_LABEL[seller.traderStatus]}
            </AppText>
          </View>
          <StatusBadge
            label={payoutLabel(seller)}
            tone={seller.payoutsActive ? STATUS_TONE.success : STATUS_TONE.warning}
          />
        </View>
        <SellerRows seller={seller} />
      </AccountSection>
      <WebsiteNote />
    </View>
  )
}
