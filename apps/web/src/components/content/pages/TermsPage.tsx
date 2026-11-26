import { ROUTES, SITE } from '#/lib/site'
import { ContentLink } from '../ContentLink'
import { ContentList } from '../ContentList'
import { ContentPage } from '../ContentPage'
import {
  CONTENT_PAGE,
  type ContentSectionDef,
} from '../content-pages'
import { POLICY } from '../policy-facts'
import { FEES_ANCHOR } from './FeesPage'
import { PROHIBITED_ANCHOR } from './ProhibitedItemsPage'

function About() {
  return (
    <>
      <p>
        {SITE.name} is an online marketplace. Independent sellers list items,
        and buyers buy them through one cart and one checkout. These terms are
        the rules for using it.
      </p>
      <p>
        {SITE.name} is not the seller of any item. When you buy, your purchase
        is from the seller whose shop the item is in. {SITE.name} runs the
        site, holds the payment until delivery and reviews problem reports.
      </p>
      <p>
        The legal name and address of the company that operates {SITE.name}{' '}
        will be added here before these terms are final.
      </p>
    </>
  )
}

function Accounts() {
  return (
    <>
      <p>
        You can browse and fill a cart without an account. You need an
        account to pay, sell, message a seller or report a listing. You sign
        up with your name, an email address and a password.
      </p>
      <ContentList>
        <li>
          The name you give is shown to sellers you buy from and on reviews
          you write.
        </li>
        <li>
          Order emails go to the email address you give, so use one you can
          read.
        </li>
        <li>
          Keep your password to yourself. You are responsible for what is done
          with your account.
        </li>
      </ContentList>
    </>
  )
}

function Selling() {
  return (
    <>
      <p>
        To sell, you create a shop and say whether you sell as a private
        individual or as a business. Buyers see which. You then set up payouts
        with Stripe, which checks your identity and bank details. A listing
        cannot go on sale until that is done.
      </p>
      <p>As a seller you agree to:</p>
      <ContentList>
        <li>list only items you own or have the right to sell</li>
        <li>
          describe each item accurately, including its condition and any
          faults
        </li>
        <li>
          ship what was bought to the address on the order, and add the
          tracking number when you ship
        </li>
        <li>
          take a listing off sale if the item is no longer available, so it
          cannot be bought twice
        </li>
        <li>keep the sale and the payment on {SITE.name}</li>
      </ContentList>
    </>
  )
}

function Listings() {
  return (
    <>
      <p>
        Some items cannot be sold on {SITE.name}. The{' '}
        <ContentLink to={ROUTES.prohibitedItems}>
          prohibited items page
        </ContentLink>{' '}
        is part of these terms. It lists the rules and what is still allowed
        under each one.
      </p>
      <p>
        Every listing is screened automatically when it goes on sale and each
        time it is edited, and can be reviewed by staff. A listing that
        matches a rule is taken off sale.
      </p>
    </>
  )
}

function Fees() {
  return (
    <>
      <p>
        Buyers pay no fee to {SITE.name}. Sellers pay {POLICY.feePercent} of
        each sale, worked out on the item price plus shipping, with a{' '}
        {POLICY.feeMinimum} minimum per order. There is no listing fee and no
        monthly fee.
      </p>
      <p>
        The fee is taken from the sale before the seller is paid. The{' '}
        <ContentLink to={ROUTES.fees}>fees page</ContentLink> shows the
        arithmetic and is part of these terms.
      </p>
    </>
  )
}

function Buying() {
  return (
    <>
      <p>
        You pay once for everything in your cart, by card, on a checkout page
        run by Stripe. The total is the item prices plus each seller&apos;s
        shipping price. You give your delivery address at checkout, and it is
        passed to the sellers you bought from so they can ship to you.
      </p>
      <p>
        Each seller ships their own items. An order from several sellers
        arrives as several parcels, and each seller&apos;s part of the order
        is handled on its own.
      </p>
    </>
  )
}

function Payouts() {
  return (
    <>
      <p>
        {SITE.name} holds the buyer&apos;s payment until the order is
        delivered. A seller is paid for their part of an order when the first
        of these happens:
      </p>
      <ContentList>
        <li>the buyer confirms delivery</li>
        <li>
          {POLICY.problemWindow} pass after the carrier reports the parcel
          delivered
        </li>
        <li>
          {POLICY.latestPayout} pass after the seller marked the order as
          shipped, if neither of the others has happened
        </li>
      </ContentList>
      <p>
        A payout is paused while a problem report or a card dispute is open,
        and is not sent if the order is refunded. If a seller was already paid
        for an order that is later refunded or lost in a card dispute, the
        payout is taken back. The{' '}
        <ContentLink to={ROUTES.fees} hash={FEES_ANCHOR.payouts}>
          fees page
        </ContentLink>{' '}
        has the detail.
      </p>
    </>
  )
}

function ProblemReports() {
  return (
    <>
      <p>
        A buyer can report a problem with an order once it has been marked as
        shipped and before the seller is paid. In practice that is within{' '}
        {POLICY.problemWindow} of delivery, unless the buyer has already
        confirmed delivery.
      </p>
      <p>
        A report pauses the seller&apos;s payout for that order. {SITE.name}{' '}
        staff review it and either refund the buyer or release the payout to
        the seller. A refund returns the item price and the shipping paid for
        that seller&apos;s part of the order.
      </p>
      <p>
        <ContentLink to={ROUTES.buyerProtection}>
          {CONTENT_PAGE.buyerProtection.title}
        </ContentLink>{' '}
        describes this process in full, including what it does not cover. It
        is a process, not insurance, and it does not promise a particular
        outcome.
      </p>
    </>
  )
}

function CardDisputes() {
  return (
    <>
      <p>
        A buyer can dispute a charge with their card issuer. The card issuer
        decides the dispute, not {SITE.name}.
      </p>
      <p>
        While a dispute is open, sellers in that order are not paid and a
        payout already sent is taken back. If the card issuer decides for the
        buyer, the sellers are not paid. If it decides for the seller, the
        seller is paid. {SITE.name} staff cannot refund an order while a
        dispute on it is open.
      </p>
    </>
  )
}

function Messages() {
  return (
    <>
      <p>
        Buyers and sellers can message each other about a listing. Do not use
        messages to move a payment off {SITE.name}, to deceive someone, to
        threaten or abuse them, or to send sexual content.
      </p>
      <p>
        Messages are{' '}
        <ContentLink
          to={ROUTES.prohibitedItems}
          hash={PROHIBITED_ANCHOR.messages}
        >
          screened automatically
        </ContentLink>{' '}
        when they are sent. A message that is very likely a scam, abusive or
        sexual is held and is not delivered unless staff clear it. Staff can
        read the messages that screening flags.
      </p>
    </>
  )
}

function Removal() {
  return (
    <>
      <p>
        {SITE.name} can take a listing off sale when automated screening
        matches it to a rule, or when staff decide it breaks these terms after
        a report. The seller is shown the reason.
      </p>
      <p>
        A seller can ask for a review of any removal. A member of staff reads
        the request and either puts the listing back on sale or explains why
        it stays removed.
      </p>
      <p>
        An account with {POLICY.strikesBeforeReview} or more automatically
        removed listings or held messages in {POLICY.strikeWindow} is reviewed
        by staff. What staff may do after that review, including closing an
        account, will be set out here before these terms are final.
      </p>
    </>
  )
}

function Liability() {
  return (
    <>
      <p>
        {SITE.name} provides the marketplace, holds payments until delivery
        and reviews problem reports. It does not make, own, inspect or ship
        the items listed. Sellers are responsible for their listings, their
        items and their shipping.
      </p>
      <p>
        {SITE.name} works to keep the site available and correct, but does not
        promise that it will always be available or free of errors.
      </p>
      <p>
        Nothing in these terms takes away a right the law gives you that
        cannot be signed away. The exact limits on what {SITE.name} is
        responsible for will be written in legal review and added here.
      </p>
    </>
  )
}

function Changes() {
  return (
    <p>
      The date at the top of this page shows when the text last changed. How
      account holders are told about a change, and how much notice they get,
      will be added before these terms are final.
    </p>
  )
}

function StillToDecide() {
  return (
    <>
      <p>
        This draft leaves the following out on purpose. Each one needs a
        decision from the company or from a lawyer.
      </p>
      <ContentList>
        <li>The operating company&apos;s legal name, address and state</li>
        <li>A contact address for questions about these terms</li>
        <li>The minimum age for holding an account</li>
        <li>
          Which law governs these terms and how disagreements are resolved
        </li>
        <li>Limits of liability</li>
        <li>Sales tax: who collects it and who reports it</li>
        <li>
          When an account can be suspended or closed, and what happens to held
          payments if it is
        </li>
        <li>How changes to these terms are announced</li>
      </ContentList>
    </>
  )
}

const SECTIONS: readonly ContentSectionDef[] = [
  { id: 'about', title: 'About these terms', Body: About },
  { id: 'accounts', title: 'Accounts', Body: Accounts },
  { id: 'selling', title: 'Selling', Body: Selling },
  { id: 'listings', title: 'Listings and prohibited items', Body: Listings },
  { id: 'fees', title: 'Fees', Body: Fees },
  { id: 'buying', title: 'Buying and payment', Body: Buying },
  { id: 'payouts', title: 'Payouts', Body: Payouts },
  {
    id: 'problem-reports',
    title: 'Problem reports and refunds',
    Body: ProblemReports,
  },
  { id: 'card-disputes', title: 'Card disputes', Body: CardDisputes },
  { id: 'messages', title: 'Messages', Body: Messages },
  { id: 'removal', title: 'Removal and appeals', Body: Removal },
  { id: 'liability', title: 'Liability', Body: Liability },
  { id: 'changes', title: 'Changes to these terms', Body: Changes },
  { id: 'still-to-decide', title: 'Still to be decided', Body: StillToDecide },
]

export function TermsPage() {
  return (
    <ContentPage
      page={CONTENT_PAGE.terms}
      lede={`The rules for buying and selling on ${SITE.name}, in plain language.`}
      sections={SECTIONS}
      isNumbered
    />
  )
}
