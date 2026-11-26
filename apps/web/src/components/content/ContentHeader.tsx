import { formatDate } from '@auctionhouse/api-client'
import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { Heading } from '#/components/common/Heading'
import { Badge } from '#/components/ui/badge'
import { ROUTES } from '#/lib/site'
import {
  CONTENT_AREA_NAME,
  CONTENT_LAST_UPDATED,
  DRAFT_LABEL,
} from './content-pages'

interface ContentHeaderProps {
  title: string
  lede: ReactNode
  showsAreaLink: boolean
  isDraft: boolean
}

export function ContentHeader({
  title,
  lede,
  showsAreaLink,
  isDraft,
}: ContentHeaderProps) {
  return (
    <header className="border-b pb-6">
      {showsAreaLink ? (
        <Link
          to={ROUTES.help}
          className="inline-flex min-h-11 items-center rounded-sm type-small text-muted-foreground underline-offset-4 hover:text-foreground hover:underline lg:hidden"
        >
          {CONTENT_AREA_NAME}
        </Link>
      ) : null}
      <Heading level={1} size="xl">
        {title}
      </Heading>
      <p className="mt-3 type-body-lg text-muted-foreground">{lede}</p>
      <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 type-small text-subtle">
        {isDraft ? <Badge variant="warning">{DRAFT_LABEL}</Badge> : null}
        <span>
          Last updated{' '}
          <time dateTime={CONTENT_LAST_UPDATED} className="tabular-nums">
            {formatDate(CONTENT_LAST_UPDATED)}
          </time>
        </span>
      </p>
    </header>
  )
}
