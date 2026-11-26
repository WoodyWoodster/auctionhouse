import { ROUTES, SITE } from '#/lib/site'
import { ContentLink } from '../ContentLink'
import { ContentList, ContentSteps } from '../ContentList'
import { ContentPage } from '../ContentPage'
import { type Fact, FactRows } from '../FactRows'
import { ShipsTo } from '../ShipsTo'
import {
  CONTENT_PAGE,
  type ContentSectionDef,
} from '../content-pages'
import { POLICY } from '../policy-facts'
import { FEES_ANCHOR } from './FeesPage'
import { PROHIBITED_ANCHOR } from './ProhibitedItemsPage'

const STAFF_ROUTES: readonly Fact[] = [
  {
    term: 'A problem with something you bought',
    detail: (
      <>
        Open the order from{' '}
        <ContentLink to={ROUTES.orders}>your orders</ContentLink> and choose
        &ldquo;Report a problem&rdquo;. The seller&apos;s payment is paused
        while staff review it.
      </>
    ),
  },
  {
    term: 'A listing that breaks the rules',
    detail:
      'Open the listing and choose “Report this listing”. The report goes to staff, who either dismiss it or take the listing off sale.',
  },
  {
    term: 'Your own listing was removed',
    detail:
      'Open it in your listings and choose “Ask for a review”. A member of staff reads the request.',
  },
]

function OneCart() {
  return (
    <>
      <p>
        Add items from as many sellers as you like to one cart. The cart
        groups them by seller and shows each seller&apos;s shipping, then one
        total. You pay that total once.
      </p>
      <ContentList>
        <li>
          You can fill a cart before you have an account. You sign in or
          create one when you pay, and your cart comes with you.
        </li>
        <li>
          Each seller ships their own items, so an order from 3 sellers
          arrives as 3 parcels.
        </li>
        <li>A cart holds up to {POLICY.cartLimit} listings.</li>
        <li>
          Adding an item to your cart does not reserve it. Items are held for
          you when you start checkout, and the checkout page stays open for{' '}
          {POLICY.checkoutMinutes} minutes.
        </li>
        <li>
          Buyers pay no fee. The total is the item prices plus shipping.
        </li>
      </ContentList>
    </>
  )
}

function Shipping() {
  return (
    <>
      <p>
        Each seller sets a shipping price for each listing. You see it on the
        listing and in your cart before you pay, and you give your delivery
        address at checkout.
      </p>
      <p>
        When a seller ships, they add a tracking number. It appears on your
        order and {SITE.name} emails you to say the parcel is on its way.
      </p>
      <ShipsTo />
    </>
  )
}

function AfterBuying() {
  return (
    <>
      <p>
        Your payment is held until your order is delivered. Each
        seller&apos;s part of the order has its own status on the{' '}
        <ContentLink to={ROUTES.orders}>orders page</ContentLink>.
      </p>
      <ContentList>
        <li>
          When an item arrives and is as described, choose &ldquo;Confirm
          delivery&rdquo;. That pays the seller straight away and cannot be
          undone.
        </li>
        <li>
          If it has not arrived, is damaged or is not as described, choose
          &ldquo;Report a problem&rdquo; within {POLICY.problemWindow} of
          delivery. That pauses the payment while staff review it.
        </li>
      </ContentList>
      <p>
        <ContentLink to={ROUTES.buyerProtection}>
          Read how {CONTENT_PAGE.buyerProtection.title} works
        </ContentLink>
        .
      </p>
    </>
  )
}

function MessageSeller() {
  return (
    <>
      <ContentSteps>
        <li>Open the listing you want to ask about.</li>
        <li>
          Choose &ldquo;Message seller&rdquo;. You need to be signed in.
        </li>
        <li>
          Write your question. The conversation is kept under{' '}
          <ContentLink to={ROUTES.messages}>Messages</ContentLink>, along with
          the seller&apos;s replies.
        </li>
      </ContentSteps>
      <p>
        Keep the payment on {SITE.name}. If someone asks you to pay another
        way, the money is not held and cannot be refunded by {SITE.name}.
        Messages are{' '}
        <ContentLink
          to={ROUTES.prohibitedItems}
          hash={PROHIBITED_ANCHOR.messages}
        >
          screened automatically
        </ContentLink>{' '}
        for scams and abuse.
      </p>
    </>
  )
}

function ReportListing() {
  return (
    <>
      <p>
        Open the listing and choose &ldquo;Report this listing&rdquo;. You
        need to be signed in. Pick a reason and add details if they help.
      </p>
      <p>
        The report goes to {SITE.name} staff, who either dismiss it or take
        the listing off sale. The{' '}
        <ContentLink to={ROUTES.prohibitedItems}>
          prohibited items page
        </ContentLink>{' '}
        lists what cannot be sold.
      </p>
    </>
  )
}

function SellingAndPayouts() {
  return (
    <>
      <ContentSteps>
        <li>
          Create a shop and say whether you sell privately or as a business.
        </li>
        <li>
          Set up payouts with Stripe, which asks for your bank and identity
          details. A listing cannot go on sale until that is done.
        </li>
        <li>
          List an item with photos, a price and a shipping price. The form
          shows the fee and your payout before you publish.
        </li>
        <li>
          When it sells, ship it to the address on the order and add the
          tracking number.
        </li>
      </ContentSteps>
      <p>
        The fee is {POLICY.feePercent} of the item price plus shipping, with a{' '}
        {POLICY.feeMinimum} minimum per order. There is no listing fee.
      </p>
      <p>
        You are paid when the buyer confirms delivery. If they do not confirm,
        you are paid {POLICY.problemWindow} after the carrier reports
        delivery, or {POLICY.latestPayout} after you ship at the latest,
        unless the buyer reports a problem.
      </p>
      <p>
        <ContentLink to={ROUTES.fees} hash={FEES_ANCHOR.examples}>
          See worked examples of the fee
        </ContentLink>{' '}
        or{' '}
        <ContentLink to={ROUTES.sell}>
          read about selling on {SITE.name}
        </ContentLink>
        .
      </p>
    </>
  )
}

function ReachStaff() {
  return (
    <>
      <p>
        Three things in the product go straight to {SITE.name} staff. Use the
        one that fits, so the right order or listing is attached to what you
        write.
      </p>
      <FactRows facts={STAFF_ROUTES} label="What reaches staff" />
      <p>
        For a question about an item, or about when an order will ship,
        message the seller.
      </p>
    </>
  )
}

const SECTIONS: readonly ContentSectionDef[] = [
  { id: 'one-cart', title: 'How the one cart works', Body: OneCart },
  { id: 'shipping', title: 'How shipping works', Body: Shipping },
  { id: 'after-you-buy', title: 'After you buy', Body: AfterBuying },
  {
    id: 'message-a-seller',
    title: 'How to message a seller',
    Body: MessageSeller,
  },
  {
    id: 'report-a-listing',
    title: 'How to report a listing',
    Body: ReportListing,
  },
  {
    id: 'selling-and-payouts',
    title: 'How selling and payouts work',
    Body: SellingAndPayouts,
  },
  {
    id: 'reach-staff',
    title: `How to reach ${SITE.name} staff`,
    Body: ReachStaff,
  },
]

export function HelpPage() {
  return (
    <ContentPage
      page={CONTENT_PAGE.help}
      lede={`Short answers about buying, shipping, messages, reports and payouts on ${SITE.name}.`}
      sections={SECTIONS}
      showsContentsOpen
    />
  )
}
