import { useState } from 'react'
import { QUIET_CARD_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'
import type { ShippingProfile } from '@auctionhouse/api-client'
import { AddShippingProfileForm } from './AddShippingProfileForm'
import { ShippingProfileRow } from './ShippingProfileRow'

interface ShippingProfilesProps {
  profiles: readonly ShippingProfile[]
  className?: string
}

export function ShippingProfiles({ profiles, className }: ShippingProfilesProps) {
  const [notice, setNotice] = useState<string | null>(null)

  return (
    <section
      aria-labelledby="shipping-profiles-heading"
      className={cn(QUIET_CARD_CLASS, 'p-5 sm:p-6', className)}
    >
      <h2
        id="shipping-profiles-heading"
        className="font-display text-xl font-bold tracking-tight"
      >
        Shipping profiles
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        A profile is a named shipping price you can reuse. Changing its price
        updates every draft and published listing that uses it.
      </p>
      {profiles.length === 0 ? null : (
        <ul className="mt-3 divide-y border-y">
          {profiles.map((profile) => (
            <ShippingProfileRow
              key={`${profile.id}-${profile.priceMinorUnits}`}
              profile={profile}
              onNotice={setNotice}
            />
          ))}
        </ul>
      )}
      <p role="status" className="mt-3 text-sm font-medium empty:hidden">
        {notice}
      </p>
      <AddShippingProfileForm />
    </section>
  )
}
