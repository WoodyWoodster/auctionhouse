import type { ShippingProfile } from '@auctionhouse/api-client'
import { useState } from 'react'
import { PANEL_CLASS, SUBSECTION_TITLE_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'
import { AddShippingProfileForm } from './AddShippingProfileForm'
import { SHIPPING_PROFILE_COLUMNS_CLASS } from './shipping-profile-columns'
import { ShippingProfileRow } from './ShippingProfileRow'

const ROW_PADDING_CLASS = 'px-4 sm:px-5'
const ADD_HEADING_ID = 'add-shipping-profile-heading'

interface ShippingProfilesProps {
  profiles: readonly ShippingProfile[]
  className?: string
}

export function ShippingProfiles({ profiles, className }: ShippingProfilesProps) {
  const [notice, setNotice] = useState<string | null>(null)

  return (
    <div className={cn('flex flex-col gap-8', className)}>
      <section
        aria-label="Your shipping profiles"
        className={cn(PANEL_CLASS, 'overflow-hidden')}
      >
        <div
          aria-hidden="true"
          className={cn(
            ROW_PADDING_CLASS,
            SHIPPING_PROFILE_COLUMNS_CLASS,
            'bg-surface py-2.5 type-caption text-muted-foreground',
          )}
        >
          <span>Profile</span>
          <span className="text-right">Price</span>
        </div>
        {profiles.length === 0 ? (
          <p
            className={cn(
              ROW_PADDING_CLASS,
              'border-t py-4 type-ui text-muted-foreground',
            )}
          >
            No profiles yet. Add one below, or name a shipping price when you
            write a listing.
          </p>
        ) : (
          <ul className="divide-y border-t">
            {profiles.map((profile) => (
              <ShippingProfileRow
                key={`${profile.id}-${profile.priceMinorUnits}`}
                profile={profile}
                onNotice={setNotice}
              />
            ))}
          </ul>
        )}
        <p
          role="status"
          className={cn(
            ROW_PADDING_CLASS,
            'border-t py-3 type-ui font-medium empty:hidden',
          )}
        >
          {notice}
        </p>
      </section>
      <section aria-labelledby={ADD_HEADING_ID} className="max-w-2xl">
        <h2 id={ADD_HEADING_ID} className={SUBSECTION_TITLE_CLASS}>
          Add a profile
        </h2>
        <AddShippingProfileForm />
      </section>
    </div>
  )
}
