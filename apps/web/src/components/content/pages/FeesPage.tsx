import { ROUTES, SITE } from '#/lib/site'
import { Arithmetic } from '../Arithmetic'
import { ContentLink } from '../ContentLink'
import { ContentAside } from '../ContentList'
import { ContentPage } from '../ContentPage'
import { type Fact, FactRows } from '../FactRows'
import { type KeyFigure, KeyFigures } from '../KeyFigures'
import {
  CONTENT_PAGE,
  type ContentSectionDef,
} from '../content-pages'
import { POLICY } from '../policy-facts'
import { BUYER_FEE_EXAMPLE, SELLER_FEE_EXAMPLES } from './fee-examples'

export const FEES_ANCHOR = {
  selling: 'selling',
  buying: 'buying',
  examples: 'examples',
  payouts: 'payouts',
  refunds: 'refunds',
} as const

const FIGURES: readonly KeyFigure[] = [
  { figure: POLICY.feePercent, label: 'Fee when an item sells' },
  { figure: POLICY.feeMinimum, label: 'Minimum fee per order' },
  { figure: POLICY.noCharge, label: 'Listing fee' },
  { figure: POLICY.noCharge, label: 'Buyer fee' },
]

const SELLING_COSTS: readonly Fact[] = [
  {
    term: 'Listing an item',
    detail: `${POLICY.noCharge}. Writing, publishing, editing and withdrawing a listing are all free.`,
  },
  {
    term: 'Monthly fee',
    detail: `${POLICY.noCharge}. There is no subscription and no charge for having a shop.`,
  },
  {
    term: 'When an item sells',
    detail: `${POLICY.feePercent} of the sale. The sale is the item price plus the shipping the buyer pays you.`,
  },
  {
    term: 'Minimum fee',
    detail: `${POLICY.feeMinimum} per order. It applies when ${POLICY.feePercent} of the order comes to less than ${POLICY.feeMinimum}.`,
  },
]

const PAYOUT_RULES: readonly Fact[] = [
  {
    term: 'The buyer confirms delivery',
    detail: 'You are paid straight away.',
  },
  {
    term: 'The carrier reports the parcel delivered',
    detail: `You are paid ${POLICY.problemWindow} later.`,
  },
  {
    term: 'Neither happens',
    detail: `The order counts as delivered ${POLICY.autoDelivery} after you mark it as shipped, and you are paid ${POLICY.problemWindow} after that: ${POLICY.latestPayout} after shipping at the latest.`,
  },
]

function SellingCosts() {
  return (
    <>
      <FactRows facts={SELLING_COSTS} label="What selling costs" />
      <p>
        The fee is worked out once per order, on everything one buyer buys
        from you in one checkout, and rounded to the nearest cent. Your payout
        is the sale minus the fee. {SITE.name} takes nothing else from it.
      </p>
      <p>
        The listing form shows the fee and your payout before you publish, so
        you know what you will receive at the price you set.
      </p>
    </>
  )
}

function BuyingCosts() {
  return (
    <>
      <p>
        Buyers pay no fee to {SITE.name}. At checkout you pay the item prices
        and each seller&apos;s shipping price. Nothing is added on top.
      </p>
      <p>
        Each seller sets their own shipping price. It is shown on the listing
        and in your cart before you pay. When your cart holds items from
        several sellers, each seller&apos;s shipping is listed separately and
        added into one total, which you pay once.
      </p>
      <Arithmetic
        title={BUYER_FEE_EXAMPLE.title}
        rows={BUYER_FEE_EXAMPLE.rows}
      />
    </>
  )
}

function WorkedExamples() {
  return (
    <>
      <p>
        Each example is one order from one buyer, worked out the way{' '}
        {SITE.name} works it out.
      </p>
      {SELLER_FEE_EXAMPLES.map((example) => (
        <Arithmetic
          key={example.title}
          title={example.title}
          rows={example.rows}
          note={example.note}
        />
      ))}
    </>
  )
}

function Payouts() {
  return (
    <>
      <p>
        {SITE.name} holds the buyer&apos;s payment until the order is
        delivered, then releases your payout through Stripe, which pays it
        into the bank account you set up. Whichever of these comes first
        decides the day.
      </p>
      <FactRows facts={PAYOUT_RULES} label="When sellers are paid" />
      <p>
        A buyer can report a problem within {POLICY.problemWindow} of
        delivery. A report pauses your payout for that order while {SITE.name}{' '}
        staff review it, and they either release the payout to you or refund
        the buyer.{' '}
        <ContentLink to={ROUTES.buyerProtection}>
          Read how {CONTENT_PAGE.buyerProtection.title} works
        </ContentLink>
        .
      </p>
      <ContentAside>
        This is slower than marketplaces that pay before delivery. It is also
        why a buyer can trust a shop they have not bought from before.
      </ContentAside>
    </>
  )
}

function Refunds() {
  return (
    <>
      <p>
        When {SITE.name} staff refund an order, the buyer gets back the item
        price and the shipping they paid you for it. {SITE.name} does not keep
        its fee on a refunded order.
      </p>
      <p>
        If the refund happens before you are paid, no payout is sent. If you
        were already paid for that order, the payout is taken back.
      </p>
    </>
  )
}

const SECTIONS: readonly ContentSectionDef[] = [
  { id: FEES_ANCHOR.selling, title: 'What selling costs', Body: SellingCosts },
  { id: FEES_ANCHOR.buying, title: 'What buying costs', Body: BuyingCosts },
  {
    id: FEES_ANCHOR.examples,
    title: 'Worked examples for sellers',
    Body: WorkedExamples,
  },
  { id: FEES_ANCHOR.payouts, title: 'When sellers are paid', Body: Payouts },
  { id: FEES_ANCHOR.refunds, title: 'If an order is refunded', Body: Refunds },
]

export function FeesPage() {
  return (
    <ContentPage
      page={CONTENT_PAGE.fees}
      lede={`Selling costs ${POLICY.feePercent} of each sale, with a ${POLICY.feeMinimum} minimum per order. Listing is free and buyers pay no fee.`}
      intro={<KeyFigures figures={FIGURES} label="The fee in numbers" />}
      sections={SECTIONS}
    />
  )
}
