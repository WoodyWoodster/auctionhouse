import { formatDate, formatDateTime } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'
import { SECONDARY_TEXT_CLASS } from './AdminTable'

const LOCALE = 'en-US'
const TIME_ZONE = 'UTC'

const timeFormatter = new Intl.DateTimeFormat(LOCALE, {
  timeStyle: 'short',
  timeZone: TIME_ZONE,
})

interface AdminTimeProps {
  value: string
  className?: string
}

export function AdminTime({ value, className }: AdminTimeProps) {
  return (
    <time
      dateTime={value}
      title={formatDateTime(value)}
      className={cn('block whitespace-nowrap tabular-nums', className)}
    >
      {formatDate(value)}
      <span className={cn(SECONDARY_TEXT_CLASS, 'block')}>
        {timeFormatter.format(new Date(value))} {TIME_ZONE}
      </span>
    </time>
  )
}
