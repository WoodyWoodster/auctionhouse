import { ROUTES, SITE } from '#/lib/site'
import { ContentLink } from '../ContentLink'
import { ContentList } from '../ContentList'
import { ContentPage } from '../ContentPage'
import { type Fact, FactRows } from '../FactRows'
import { Timeline, type TimelineStep } from '../Timeline'
import {
  CONTENT_PAGE,
  type ContentSectionDef,
} from '../content-pages'
import { POLICY } from '../policy-facts'
import { FEES_ANCHOR } from './FeesPage'

const STEPS: readonly TimelineStep[] = [
  {
    title: 'You pay once at checkout',
    detail: `${SITE.name} holds the money. No seller is paid yet.`,
  },
  {
    title: 'Each seller ships their items',
    detail:
      'A tracking number appears on your order. Shipping an order does not pay the seller.',
  },
  {
    title: 'Your order is delivered',
    detail: `You have ${POLICY.problemWindow} from delivery to report a problem. A report pauses the payment.`,
  },
  {
    title: 'The seller is paid',
    detail: `This happens when you confirm delivery, or when the ${POLICY.problemWindow} pass with no report.`,
  },
]

const PAYMENT_RULES: readonly Fact[] = [
  {
    term: 'You confirm delivery',
    detail:
      'The seller is paid straight away. Confirming cannot be undone, so confirm only when the item has arrived and is as described.',
  },
  {
    term: 'The carrier reports the parcel delivered',
    detail: `The seller is paid ${POLICY.problemWindow} later, unless you report a problem first.`,
  },
  {
    term: 'Neither happens',
    detail: `The order counts as delivered ${POLICY.autoDelivery} after the seller marked it as shipped. The seller is paid ${POLICY.problemWindow} after that, unless you report a problem first.`,
  },
]

function PaymentHeld() {
  return (
    <>
      <p>
        You pay once at checkout for everything in your cart. {SITE.name}{' '}
        holds the money for each seller&apos;s part of the order. A seller is
        not paid when you pay, and is not paid when they ship.
      </p>
      <p>
        Card payments are processed by Stripe. You enter your card details on
        Stripe&apos;s checkout page, and {SITE.name} never sees or stores your
        card number.
      </p>
    </>
  )
}

function SellerPaid() {
  return (
    <>
      <p>
        Each seller&apos;s part of your order is handled on its own. For each
        one, whichever of these comes first decides when the seller is paid.
      </p>
      <FactRows facts={PAYMENT_RULES} label="When the seller is paid" />
      <p>
        A seller who has not marked an order as shipped is not paid for it.
      </p>
    </>
  )
}

function ProblemWindow() {
  return (
    <>
      <p>
        You can report a problem from the moment the seller marks your order
        as shipped until the seller is paid. If you do not confirm delivery
        yourself, that is {POLICY.problemWindow} after delivery.
      </p>
      <p>Report a problem when:</p>
      <ContentList>
        <li>the parcel has not arrived</li>
        <li>the item arrived damaged</li>
        <li>the item is not as the listing described it</li>
      </ContentList>
      <p>
        To report, open the order from{' '}
        <ContentLink to={ROUTES.orders}>your orders</ContentLink>, choose
        &ldquo;Report a problem&rdquo; and say what is wrong.
      </p>
      <p>
        Once the seller has been paid, the order no longer offers
        &ldquo;Report a problem&rdquo;. That includes when you have confirmed
        delivery yourself, so check the item before you confirm.
      </p>
    </>
  )
}

function AfterReport() {
  return (
    <>
      <p>
        The payment to the seller is paused straight away, and the seller sees
        what you wrote. {SITE.name} staff then review the report and do one of
        two things:
      </p>
      <ContentList>
        <li>
          refund you the item price and the shipping you paid for that
          seller&apos;s part of the order, to the card you paid with
        </li>
        <li>release the payment to the seller</li>
      </ContentList>
      <p>
        Your order page shows that the payment is paused while the review is
        open. Other sellers in the same order are not affected.
      </p>
      <p>
        {SITE.name} does not promise a particular outcome, and there is no
        published time limit for a review yet.
      </p>
    </>
  )
}

function NotCovered() {
  return (
    <>
      <ContentList>
        <li>
          Payments made outside {SITE.name} checkout. If a seller asks you to
          pay by bank transfer, cash app, gift card or any other route, the
          money is not held and cannot be refunded by {SITE.name}.
        </li>
        <li>
          Problems reported after the seller has been paid, including after
          you have confirmed delivery.
        </li>
        <li>
          A change of mind. {SITE.name} has no returns process. If you no
          longer want an item that arrived as described, ask the seller by
          message. Whether they take it back is their decision.
        </li>
      </ContentList>
    </>
  )
}

function NotShipped() {
  return (
    <>
      <p>
        A seller is paid only for an order they have marked as shipped. Until
        then your money stays held.
      </p>
      <p>
        &ldquo;Report a problem&rdquo; appears on the order once the seller
        marks it as shipped. Before that, message the seller from the listing
        to ask when it will ship.
      </p>
      <p>
        {SITE.name} does not yet set a date by which a seller must ship. If
        the seller does not answer, a card dispute, described next, is the
        other route.
      </p>
    </>
  )
}

function CardDisputes() {
  return (
    <>
      <p>
        You can also dispute the charge with your card issuer. A dispute is
        decided by the card issuer, not by {SITE.name}.
      </p>
      <ContentList>
        <li>
          While a dispute is open, sellers in that order are not paid, and a
          payout that was already sent is taken back.
        </li>
        <li>
          If the card issuer decides for you, it returns your money and the
          sellers are not paid.
        </li>
        <li>If it decides for the seller, the seller is paid.</li>
      </ContentList>
      <p>
        A dispute covers the whole payment, so it affects every seller in that
        order. While one is open, {SITE.name} staff cannot refund the order
        themselves, so use one route at a time.
      </p>
    </>
  )
}

function ForSellers() {
  return (
    <p>
      The same rules decide when you are paid. The{' '}
      <ContentLink to={ROUTES.fees} hash={FEES_ANCHOR.payouts}>
        fees page
      </ContentLink>{' '}
      sets them out from the seller&apos;s side.
    </p>
  )
}

const SECTIONS: readonly ContentSectionDef[] = [
  { id: 'payment-held', title: 'Your payment is held', Body: PaymentHeld },
  { id: 'seller-paid', title: 'When the seller is paid', Body: SellerPaid },
  {
    id: 'problem-window',
    title: `The ${POLICY.problemWindow} to report a problem`,
    Body: ProblemWindow,
  },
  {
    id: 'after-report',
    title: 'What happens when you report a problem',
    Body: AfterReport,
  },
  { id: 'not-covered', title: 'What is not covered', Body: NotCovered },
  { id: 'not-shipped', title: 'If the seller does not ship', Body: NotShipped },
  { id: 'card-disputes', title: 'Card disputes', Body: CardDisputes },
  { id: 'for-sellers', title: 'If you are the seller', Body: ForSellers },
]

export function ProtectionPage() {
  return (
    <ContentPage
      page={CONTENT_PAGE.buyerProtection}
      lede={`Your payment is held until your order is delivered. If it does not arrive or is not as described, tell us within ${POLICY.problemWindow} of delivery and the seller is not paid while we look into it.`}
      intro={<Timeline steps={STEPS} label="How an order is protected" />}
      sections={SECTIONS}
    />
  )
}
