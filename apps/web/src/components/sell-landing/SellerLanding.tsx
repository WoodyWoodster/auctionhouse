import { BecomeSellerForm } from '#/components/sell/BecomeSellerForm'
import { EarningsCalculator } from './EarningsCalculator'
import { FeeComparison } from './FeeComparison'
import { FeeFacts } from './FeeFacts'
import { LandingCta } from './LandingCta'
import { LandingHero } from './LandingHero'
import { NewMarketplaceNote } from './NewMarketplaceNote'
import { PayoutRules } from './PayoutRules'
import { SaleProtection } from './SaleProtection'
import { SellerFaq } from './SellerFaq'
import { SellingReasons } from './SellingReasons'
import { SellingSteps } from './SellingSteps'
import { StickyStartBar } from './StickyStartBar'
import { useSaleExample } from './use-sale-example'
import { WhatYouCanSell } from './WhatYouCanSell'

export function SellerLanding({ signedIn }: { signedIn: boolean }) {
  const example = useSaleExample()

  return (
    <>
      <LandingHero signedIn={signedIn}>
        {signedIn ? (
          <BecomeSellerForm />
        ) : (
          <EarningsCalculator example={example} />
        )}
      </LandingHero>
      <FeeFacts />
      <FeeComparison example={example} />
      <SellingSteps />
      <PayoutRules />
      <SaleProtection />
      <SellingReasons />
      <WhatYouCanSell />
      <NewMarketplaceNote />
      <SellerFaq />
      <LandingCta signedIn={signedIn} />
      {signedIn ? null : <StickyStartBar />}
    </>
  )
}
