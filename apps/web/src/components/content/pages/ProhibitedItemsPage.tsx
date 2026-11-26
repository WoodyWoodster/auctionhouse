import { REPORT_REASON_LABEL } from '@auctionhouse/api-client'
import { SITE } from '#/lib/site'
import { ContentAside, ContentList, ContentSteps } from '../ContentList'
import { ContentPage } from '../ContentPage'
import { ItemRule } from '../ItemRule'
import { CONTENT_PAGE, type ContentSectionDef } from '../content-pages'
import { POLICY } from '../policy-facts'
import { PROHIBITED_RULES } from './prohibited-rules'

export const PROHIBITED_ANCHOR = {
  rules: 'what-cannot-be-sold',
  listings: 'how-listings-are-screened',
  removal: 'when-a-listing-is-removed',
  review: 'ask-for-a-review',
  messages: 'how-messages-are-screened',
  report: 'report-a-listing',
} as const

const REPORT_REASONS = Object.values(REPORT_REASON_LABEL)

function Rules() {
  return (
    <>
      <p>
        These are the rules every listing is screened against. Each one says
        what is not allowed and what is still fine, because ordinary items
        often mention a banned word innocently.
      </p>
      <ul className="border-b">
        {PROHIBITED_RULES.map((rule) => (
          <ItemRule key={rule.name} rule={rule} />
        ))}
      </ul>
      <p>
        Naming a prohibited item in code, slang or a deliberate misspelling
        does not make it allowed.
      </p>
      <ContentAside>
        This list is what {SITE.name} screens for. It is not legal advice, and
        you are still responsible for following the law where you sell.
      </ContentAside>
    </>
  )
}

function ListingScreening() {
  return (
    <>
      <p>
        When you put a listing on sale, and each time you edit it, an
        automated system reads its title and description and scores them
        against each rule above.
      </p>
      <ContentList>
        <li>
          A listing that clearly passes stays on sale and nothing else
          happens. This is the usual result.
        </li>
        <li>A listing that clearly matches a rule is taken off sale.</li>
        <li>
          A listing in between gets a second automated check. It is taken off
          sale if that check finds a prohibited item, or if the check cannot
          be completed.
        </li>
      </ContentList>
      <p>
        Screening runs just after the listing goes on sale, so a listing can
        be visible for a short time before it is checked. {SITE.name} staff
        can also remove a listing after someone reports it.
      </p>
    </>
  )
}

function Removal() {
  return (
    <>
      <p>
        The listing is taken off sale and can no longer be bought. In your
        listings it is marked as removed, with the reason: the rule the
        screening matched, or the explanation staff wrote. The same reason is
        emailed to you.
      </p>
      <p>
        An automatic removal is a hold while staff review the listing. It is
        not a final decision. Your other listings stay on sale.
      </p>
      <p>
        An account with {POLICY.strikesBeforeReview} or more automatically
        removed listings or held messages in {POLICY.strikeWindow} is put in
        front of staff for review. Staff can then suspend the account. While
        it is suspended the account cannot sign in and its listings are
        hidden, and the reason is emailed to the account holder.
      </p>
    </>
  )
}

function Review() {
  return (
    <>
      <ContentSteps>
        <li>Open the removed listing in your listings.</li>
        <li>
          Choose &ldquo;Ask for a review&rdquo; and say what the item really
          is.
        </li>
        <li>
          A member of staff reads it and either puts the listing back on sale
          or explains why it stays removed.
        </li>
      </ContentSteps>
      <p>
        A person reads your request, not a program. Once staff have put a
        listing back on sale, automated screening does not remove it again.
      </p>
    </>
  )
}

function MessageScreening() {
  return (
    <>
      <p>
        Every message between a buyer and a seller is screened automatically
        when it is sent. It is checked for four things: requests to pay
        outside checkout, scams, abuse or threats, and sexual content.
      </p>
      <ContentList>
        <li>
          A message that looks like a request to pay outside {SITE.name} is
          delivered with a warning to the person receiving it.
        </li>
        <li>
          A message that is very likely a scam, abusive or sexual is held. It
          is not delivered unless staff clear it, and the sender is told it
          was held.
        </li>
      </ContentList>
      <p>
        Staff can read the messages that screening flags. Only pay through{' '}
        {SITE.name} checkout: a payment made anywhere else is not held and
        cannot be refunded by {SITE.name}.
      </p>
    </>
  )
}

function ReportListing() {
  return (
    <>
      <p>
        If you see a listing that breaks these rules, open it and choose
        &ldquo;Report this listing&rdquo;. You need to be signed in. Pick the
        reason that fits:
      </p>
      <ContentList>
        {REPORT_REASONS.map((reason) => (
          <li key={reason}>{reason}</li>
        ))}
      </ContentList>
      <p>
        Your report goes to {SITE.name} staff, who either dismiss it or take
        the listing off sale and tell the seller why.
      </p>
    </>
  )
}

const SECTIONS: readonly ContentSectionDef[] = [
  { id: PROHIBITED_ANCHOR.rules, title: 'What cannot be sold', Body: Rules },
  {
    id: PROHIBITED_ANCHOR.listings,
    title: 'How listings are screened',
    Body: ListingScreening,
  },
  {
    id: PROHIBITED_ANCHOR.removal,
    title: 'What happens when a listing is removed',
    Body: Removal,
  },
  {
    id: PROHIBITED_ANCHOR.review,
    title: 'How to ask for a review',
    Body: Review,
  },
  {
    id: PROHIBITED_ANCHOR.messages,
    title: 'How messages are screened',
    Body: MessageScreening,
  },
  {
    id: PROHIBITED_ANCHOR.report,
    title: 'How to report a listing',
    Body: ReportListing,
  },
]

export function ProhibitedItemsPage() {
  return (
    <ContentPage
      page={CONTENT_PAGE.prohibitedItems}
      lede={`${SITE.name} screens every listing against ${PROHIBITED_RULES.length} rules when it goes on sale, and again each time it is edited. This page lists them and says what happens when a listing is removed.`}
      sections={SECTIONS}
    />
  )
}
