import { formatDate, formatMoney } from '@auctionhouse/api-client'
import { ContentLink } from '#/components/content/ContentLink'
import { CONTENT_PAGE } from '#/components/content/content-pages'
import { estimatePayout } from '#/components/sell/listing-payout'
import { SITE } from '#/lib/site'
import {
  FEES_CHECKED_ON,
  FEE_CURRENCY,
  MARKETPLACE_FEES,
} from './competitor-fees'
import { FeeComparisonTable } from './FeeComparisonTable'
import { LANDING_ANCHOR } from './landing-anchors'
import { LandingSection } from './LandingSection'
import { SaleExampleFields } from './SaleExampleFields'
import type { SaleExampleState } from './use-sale-example'

function saleSummary(example: SaleExampleState): string {
  if (example.sale === null) {
    return 'Enter an item price and a shipping price in US dollars to compare.'
  }
  const estimate = estimatePayout(
    example.sale.itemMinorUnits,
    example.sale.shippingMinorUnits,
  )
  const money = (minorUnits: number) => formatMoney(minorUnits, FEE_CURRENCY)
  return `On ${SITE.name} the buyer pays ${money(estimate.saleMinorUnits)}, the fee is ${money(estimate.feeMinorUnits)} and you get ${money(estimate.payoutMinorUnits)}.`
}

function tableCaption(example: SaleExampleState): string {
  return example.sale === null
    ? 'What the seller pays and what the buyer pays extra, by marketplace'
    : `What the seller pays and what the buyer pays extra, by marketplace, for an item sold at ${formatMoney(example.sale.itemMinorUnits, FEE_CURRENCY)} with ${formatMoney(example.sale.shippingMinorUnits, FEE_CURRENCY)} shipping`
}

export function FeeComparison({ example }: { example: SaleExampleState }) {
  return (
    <LandingSection
      id={LANDING_ANCHOR.fees}
      headingId="fee-comparison-heading"
      title="How the fee compares"
      lede={`The same sale on ${MARKETPLACE_FEES.length} marketplaces, worked out from the fees each one publishes. Change the prices to match what you sell.`}
    >
      <div className="flex flex-col gap-5">
        <SaleExampleFields
          example={example}
          legend="The sale to compare"
          className="max-w-sm"
        />
        <p aria-live="polite" className="tabular-nums">
          {saleSummary(example)}
        </p>
        <FeeComparisonTable
          sale={example.sale}
          caption={tableCaption(example)}
        />
        <p className="max-w-prose">
          Depop charges sellers less than {SITE.name} does, and charges buyers a
          separate fee. Facebook Marketplace charges nothing for local pickup.{' '}
          {SITE.name} charges buyers nothing.{' '}
          <ContentLink to={CONTENT_PAGE.fees.path}>
            How the {SITE.name} fee is worked out
          </ContentLink>
        </p>
        <p className="max-w-prose type-small text-muted-foreground">
          <span className="font-medium text-foreground">
            Fees as published by each marketplace for sellers in the United
            States, checked on {formatDate(FEES_CHECKED_ON)}.
          </span>{' '}
          The figures leave
          out sales tax in the fee base, optional ads and promoted listings,
          store subscriptions, category exceptions and eBay's charge of $0.35
          for each listing after the first 250 in a month. Poshmark's rate was
          read from its sell page. Facebook's help centre states 10% and its
          marketing page states 5%; the help centre figure is used here.
          Marketplaces change their fees, so check the source before you rely
          on a figure.
        </p>
      </div>
    </LandingSection>
  )
}
