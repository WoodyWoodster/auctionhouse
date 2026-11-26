import { Link } from '@tanstack/react-router'
import { ContentLink } from '#/components/content/ContentLink'
import { CONTENT_PAGE } from '#/components/content/content-pages'
import { SUBSECTION_TITLE_CLASS, TEXT_LINK_CLASS } from '#/lib/layout'
import { ROUTES } from '#/lib/site'
import { useShell } from '#/lib/use-shell'
import { cn } from '#/lib/utils'
import { LandingSection } from './LandingSection'

const NOT_ALLOWED = [
  'Firearms, ammunition, explosives and restricted weapons',
  'Illegal drugs, cannabis products and prescription medicine',
  'Counterfeits and knock-offs of a brand',
  'Stolen goods, account logins and forged documents',
  'Products from endangered or protected animals',
  'Sexual services, explicit content and used intimate items',
  'Items that promote hatred of a group',
  'Recalled or hazardous goods',
] as const

const NEEDED = [
  'An account, made with your name, an email address and a password',
  'A shop name, and whether you sell as a private individual or a business',
  'Bank and identity details, which you give to Stripe before your first listing goes on sale',
  'At least one photo of each item',
] as const

const LIST_CLASS = 'mt-3 flex flex-col gap-2 text-muted-foreground'

export function WhatYouCanSell() {
  const { verticals } = useShell()

  return (
    <LandingSection
      headingId="what-you-can-sell-heading"
      title="What you can sell"
      lede="New, used and handmade goods that you can ship. Each listing goes in one department so buyers can find it."
    >
      <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
        {verticals.length === 0 ? null : (
          <div className="border-t pt-5 sm:col-span-2">
            <h3 className={SUBSECTION_TITLE_CLASS}>Departments</h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-8 gap-y-2 lg:grid-cols-3">
              {verticals.map((vertical) => (
                <li key={vertical.id}>
                  <Link
                    to={ROUTES.category}
                    params={{ _splat: vertical.id }}
                    className={cn(TEXT_LINK_CLASS, 'font-normal')}
                  >
                    {vertical.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="border-t pt-5">
          <h3 className={SUBSECTION_TITLE_CLASS}>What you cannot sell</h3>
          <ul className={LIST_CLASS}>
            {NOT_ALLOWED.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="mt-3 type-ui text-muted-foreground">
            Listings are screened automatically against this list and can be
            reviewed by staff.{' '}
            <ContentLink to={CONTENT_PAGE.prohibitedItems.path}>
              Prohibited items in full
            </ContentLink>
          </p>
        </div>
        <div className="border-t pt-5">
          <h3 className={SUBSECTION_TITLE_CLASS}>What you need</h3>
          <ul className={LIST_CLASS}>
            {NEEDED.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </LandingSection>
  )
}
