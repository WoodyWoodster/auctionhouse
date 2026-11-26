import { ROUTES, SITE } from '#/lib/site'
import { ContentLink } from '../ContentLink'
import { ContentList } from '../ContentList'
import { ContentPage } from '../ContentPage'
import { type Fact, FactRows } from '../FactRows'
import {
  CONTENT_PAGE,
  type ContentSectionDef,
} from '../content-pages'
import { POLICY } from '../policy-facts'
import { PROHIBITED_ANCHOR } from './ProhibitedItemsPage'

const COLLECTED: readonly Fact[] = [
  {
    term: 'Your account',
    detail:
      'Your name, your email address and your password. The password is stored as a hash, not as readable text. Each sign-in also records the IP address and browser it came from.',
  },
  {
    term: 'Your orders',
    detail:
      'What you bought, what you paid, and the delivery name and address you gave at checkout. Later, the tracking number, delivery date and anything you write in a problem report.',
  },
  {
    term: 'Your payment',
    detail: `You enter card details on Stripe's checkout page. ${SITE.name} receives a reference to the payment from Stripe. It never receives or stores your card number.`,
  },
  {
    term: 'Your shop, if you sell',
    detail: `Your shop name, whether you sell privately or as a business, and your listings and photos. Your bank details and identity documents go to Stripe. ${SITE.name} stores only the ID of your Stripe account and whether it can receive payouts.`,
  },
  {
    term: 'Your messages',
    detail:
      'The messages you send and receive about listings, and whether automated screening flagged or held them.',
  },
  {
    term: 'Reports and reviews',
    detail:
      'Listings you report and what you wrote, requests for a review of a removal, and reviews you leave for sellers.',
  },
  {
    term: 'Your country',
    detail:
      'The country your connection comes from, as reported by Cloudflare. It is used to tell you whether sellers ship to you. It is not saved to your account.',
  },
]

const PROCESSORS: readonly Fact[] = [
  {
    term: 'Stripe',
    detail:
      'Takes card payments on its own checkout page, collects your delivery address there, pays sellers, and checks seller identity and bank details.',
  },
  {
    term: 'Cloudflare',
    detail:
      'Hosts the site, stores listing photos, sends order emails, keeps request logs, and carries screening requests to the providers below.',
  },
  {
    term: 'TypeSafe and OpenAI',
    detail:
      'Run the automated models that screen listing text and message text. They receive the text being screened, not your name, email address or delivery address.',
  },
  {
    term: 'EasyPost',
    detail:
      'Receives the tracking number a seller adds to an order and reports back when the carrier delivers the parcel.',
  },
]

function Covers() {
  return (
    <>
      <p>
        This page says what personal data {SITE.name} collects when you use
        the site, why, and which other companies handle it. It is written
        from what the product does today.
      </p>
      <p>
        The name and address of the company responsible for this data will be
        added here before this page is final.
      </p>
    </>
  )
}

function Collected() {
  return (
    <>
      <FactRows facts={COLLECTED} label="What is collected" />
      <p>
        {SITE.name} also counts listing views, items added to carts, checkouts
        started and orders paid. These are totals per department. They are not
        linked to you.
      </p>
    </>
  )
}

function Uses() {
  return (
    <ContentList>
      <li>To sign you in and keep you signed in.</li>
      <li>
        To take payment, hold it until delivery, pay sellers and make refunds.
      </li>
      <li>
        To give each seller the delivery name and address for the items you
        bought from them, so they can ship.
      </li>
      <li>
        To email you about your orders: when you pay, and when a seller ships.
        Sellers are emailed when they make a sale and when a buyer reports a
        problem with it.
      </li>
      <li>To deliver messages between buyers and sellers.</li>
      <li>
        To screen listings and messages against the rules, and to let staff
        review reports, held messages and problem reports.
      </li>
    </ContentList>
  )
}

function Screening() {
  return (
    <>
      <p>
        The title and description of every listing, and the text of every
        message, are screened by automated models run by other companies. The
        text is sent to them through a Cloudflare gateway.
      </p>
      <p>
        Only the text is sent. If you write personal details into a listing or
        a message, those details are part of what is screened.
      </p>
      <p>
        Screening can take a listing off sale or hold a message. A person on{' '}
        {SITE.name} staff can review either. The{' '}
        <ContentLink
          to={ROUTES.prohibitedItems}
          hash={PROHIBITED_ANCHOR.listings}
        >
          prohibited items page
        </ContentLink>{' '}
        explains how it works and how to ask for a review.
      </p>
    </>
  )
}

function Processors() {
  return (
    <>
      <p>
        These companies handle personal data so that {SITE.name} can run.
      </p>
      <FactRows facts={PROCESSORS} label="Companies that process data" />
      <p>
        Nothing in the product sells your data or passes it to advertisers.
      </p>
    </>
  )
}

function Cookies() {
  return (
    <>
      <ContentList>
        <li>
          One cookie keeps you signed in. It is set when you sign in or sign
          up and removed when you sign out.
        </li>
        <li>
          If you add something to your cart before signing in, one cookie
          remembers that cart for up to {POLICY.guestCartKept}. It is removed
          when you sign in, and the cart moves to your account.
        </li>
        <li>
          If you choose a dark or light appearance, that choice is saved in
          your browser&apos;s local storage. It is not sent to {SITE.name}.
        </li>
        <li>
          Stripe sets its own cookies on its checkout page and its seller
          setup pages.
        </li>
      </ContentList>
      <p>
        {SITE.name} sets no advertising cookies and no analytics cookies.
      </p>
    </>
  )
}

function Visible() {
  return (
    <ContentList>
      <li>
        Listings, photos, shop names and whether a seller is private or a
        business are public. Listings are also published as a feed that other
        software can read.
      </li>
      <li>
        A review you write is public and shows your name next to the
        seller&apos;s shop.
      </li>
      <li>
        A seller you buy from sees your name and delivery address for that
        order, and anything you write in a problem report about it.
      </li>
      <li>The person you message sees your messages.</li>
      <li>
        {SITE.name} staff can see orders, reports, problem reports and the
        messages that screening flags.
      </li>
    </ContentList>
  )
}

function Retention() {
  return (
    <p>
      {SITE.name} does not yet delete data on a schedule. How long each kind
      of data is kept will be decided and written here before this page is
      final.
    </p>
  )
}

function Choices() {
  return (
    <p>
      There is not yet a way to download or delete your account data yourself.
      That, and an address for privacy requests, will be added before this
      page is final.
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
        <li>The company responsible for the data, and its address</li>
        <li>A contact address for privacy requests</li>
        <li>How long each kind of data is kept</li>
        <li>How to get a copy of your data or have it deleted</li>
        <li>Where the database is hosted and in which country</li>
        <li>
          Whether Cloudflare security cookies are in use on the live site
        </li>
        <li>The rights that apply under state privacy laws</li>
      </ContentList>
    </>
  )
}

const SECTIONS: readonly ContentSectionDef[] = [
  { id: 'what-this-covers', title: 'What this page covers', Body: Covers },
  {
    id: 'what-is-collected',
    title: `What ${SITE.name} collects`,
    Body: Collected,
  },
  { id: 'how-it-is-used', title: 'How it is used', Body: Uses },
  { id: 'automated-screening', title: 'Automated screening', Body: Screening },
  {
    id: 'other-companies',
    title: 'Other companies that handle data',
    Body: Processors,
  },
  {
    id: 'cookies',
    title: 'Cookies and browser storage',
    Body: Cookies,
  },
  {
    id: 'what-others-see',
    title: 'What other people can see',
    Body: Visible,
  },
  { id: 'retention', title: 'How long data is kept', Body: Retention },
  { id: 'your-choices', title: 'Your choices', Body: Choices },
  { id: 'still-to-decide', title: 'Still to be decided', Body: StillToDecide },
]

export function PrivacyPage() {
  return (
    <ContentPage
      page={CONTENT_PAGE.privacy}
      lede={`What ${SITE.name} collects about you, why, and which other companies handle it.`}
      sections={SECTIONS}
      isNumbered
    />
  )
}
