import { Link } from '@tanstack/react-router'
import {
  CONVERSATION_SIDE,
  type ConversationSide,
  LISTING_STATUS_LABEL,
  formatMoney,
} from '@auctionhouse/api-client'
import { ListingStatus } from '@auctionhouse/domain'
import { ArrowLeftIcon } from 'lucide-react'
import { Thumbnail } from '#/components/common/Thumbnail'
import { StatusBadge } from '#/components/marketplace/StatusBadge'
import { Button } from '#/components/ui/button'
import { TEXT_LINK_CLASS } from '#/lib/layout'
import { displayImage, PHOTO_LAYOUT } from '#/lib/marketplace/photo-display'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import type { ThreadListing } from './thread-listing'

const ROLE_LABEL: Record<ConversationSide, string> = {
  [CONVERSATION_SIDE.buyer]: 'Buyer',
  [CONVERSATION_SIDE.seller]: 'Seller',
}

const UNKNOWN_LISTING_TITLE = 'View the listing'

interface ThreadHeaderProps {
  otherPartyName: string
  otherSide: ConversationSide
  listingId: string
  listingTitle: string | null
  listing: ThreadListing | null
}

export function ThreadHeader({
  otherPartyName,
  otherSide,
  listingId,
  listingTitle,
  listing,
}: ThreadHeaderProps) {
  return (
    <header className="flex items-center gap-3 border-b px-2 py-3 sm:px-4 lg:px-6">
      <Button asChild variant="ghost" size="icon" className="lg:hidden">
        <Link to={ROUTES.messages}>
          <ArrowLeftIcon aria-hidden="true" />
          <span className="sr-only">All messages</span>
        </Link>
      </Button>
      <Thumbnail
        image={displayImage(listing?.image, PHOTO_LAYOUT.threadHeader)}
        className="w-10 shrink-0 rounded-md"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 pr-2">
        <div className="flex items-baseline gap-2">
          <h1 className="truncate type-title-sm">
            <span className="sr-only">Conversation with </span>
            {otherPartyName}
          </h1>
          <span className="shrink-0 type-small text-muted-foreground">
            {ROLE_LABEL[otherSide]}
          </span>
        </div>
        <p className="flex min-w-0 items-center gap-2 type-small text-muted-foreground">
          <Link
            to={ROUTES.listing}
            params={{ id: listingId }}
            className={cn(TEXT_LINK_CLASS, 'truncate pb-0.5 font-normal')}
          >
            {listingTitle ?? UNKNOWN_LISTING_TITLE}
          </Link>
          {listing === null ? null : (
            <span className="shrink-0 font-medium text-foreground tabular-nums">
              {formatMoney(listing.priceMinorUnits, listing.currency)}
            </span>
          )}
          {listing === null || listing.status === ListingStatus.Active ? null : (
            <StatusBadge label={LISTING_STATUS_LABEL[listing.status]} />
          )}
        </p>
      </div>
    </header>
  )
}
