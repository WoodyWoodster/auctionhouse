import { Link, useRouter } from '@tanstack/react-router'
import { FormAlert } from '#/components/forms/FormAlert'
import { STATUS_TONE, StatusBadge } from '#/components/marketplace/StatusBadge'
import { Button } from '#/components/ui/button'
import { MESSAGE_CONCERN_LABEL } from '@auctionhouse/api-client'
import type { FlaggedMessage } from '@auctionhouse/api-client'
import {
  describeReleaseFailure,
  releaseMessage,
} from '#/lib/marketplace/admin'
import { useApiAction } from '#/lib/marketplace/use-api-action'
import { TEXT_LINK_CLASS } from '#/lib/layout'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import { CELL_CLASS, SECONDARY_TEXT_CLASS } from './AdminTable'
import { AdminTime } from './AdminTime'

export const FLAGGED_MESSAGE_COLUMNS = [
  { label: 'Status' },
  { label: 'Message' },
  { label: 'From' },
  { label: 'Sent' },
  { label: 'Action' },
] as const

const HELD_LABEL = 'Held'
const DELIVERED_LABEL = 'Delivered'

interface FlaggedMessageRowProps {
  message: FlaggedMessage
  onResolved: (notice: string) => void
}

export function FlaggedMessageRow({
  message,
  onResolved,
}: FlaggedMessageRowProps) {
  const router = useRouter()
  const release = useApiAction({
    request: () => releaseMessage(message.messageId),
    describeFailure: describeReleaseFailure,
    onSuccess: async () => {
      onResolved(`Message from ${message.senderName} delivered.`)
      await router.invalidate()
    },
    onFailure: () => router.invalidate(),
  })

  return (
    <tr>
      <td className={cn(CELL_CLASS, 'w-px whitespace-nowrap')}>
        <StatusBadge
          label={message.held ? HELD_LABEL : DELIVERED_LABEL}
          tone={message.held ? STATUS_TONE.warning : STATUS_TONE.neutral}
        />
      </td>
      <td className={CELL_CLASS}>
        <p className="font-medium">
          {message.concerns
            .map((concern) => MESSAGE_CONCERN_LABEL[concern])
            .join(', ')}
        </p>
        <p className="mt-1 max-w-prose break-words whitespace-pre-wrap">
          {message.body}
        </p>
      </td>
      <th scope="row" className={cn(CELL_CLASS, 'w-1/4 text-left font-normal')}>
        <span className="font-medium">{message.senderName}</span>
        <span className={cn(SECONDARY_TEXT_CLASS, 'mt-1 block')}>
          About{' '}
          <Link
            to={ROUTES.listing}
            params={{ id: message.listingId }}
            className={cn(TEXT_LINK_CLASS, 'font-normal')}
          >
            {message.listingTitle}
          </Link>
        </span>
      </th>
      <td className={cn(CELL_CLASS, 'w-px')}>
        <AdminTime value={message.sentAt} />
      </td>
      <td className={cn(CELL_CLASS, 'w-px')}>
        {message.held ? (
          <div className="flex w-max max-w-64 flex-col gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={release.run}
              disabled={release.isRunning}
              aria-busy={release.isRunning}
              className="w-fit"
            >
              {release.isRunning ? 'Delivering…' : 'Deliver message'}
            </Button>
            <FormAlert message={release.error} />
          </div>
        ) : (
          <span className={SECONDARY_TEXT_CLASS}>None needed</span>
        )}
      </td>
    </tr>
  )
}
