import { SITE } from '#/lib/site'
import { LandingSection } from './LandingSection'

export function NewMarketplaceNote() {
  return (
    <LandingSection
      headingId="new-marketplace-heading"
      title={`${SITE.name} is new`}
    >
      <div className="flex max-w-prose flex-col gap-3">
        <p>
          {SITE.name} has fewer buyers than eBay or Etsy today. A listing costs
          nothing until it sells, and nothing here asks you to sell only on{' '}
          {SITE.name}.
        </p>
        <p className="text-muted-foreground">
          Keep selling wherever you sell now and list the same items here. If
          one sells somewhere else, take it off sale so nobody can buy it
          twice.
        </p>
      </div>
    </LandingSection>
  )
}
