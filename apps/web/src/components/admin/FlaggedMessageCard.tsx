import { Link, useRouter } from '@tanstack/react-router'
import { FormAlert } from '#/components/forms/FormAlert'
import { Button } from '#/components/ui/button'
import {
  MESSAGE_CONCERN_LABEL,
  formatDateTime,
} from '@auctionhouse/api-client'
import type { FlaggedMessage } from '@auctionhouse/api-client'
import {
  describeReleaseFailure,
  releaseMessage,
} from '#/lib/marketplace/admin'
import { useApiAction } from '#/lib/marketplace/use-api-action'
import { ROUTES } from '#/lib/site'

const LISTING_LINK_CLASS =
  'rounded-sm underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

interface FlaggedMessageCardProps {
  message: FlaggedMessage
  onResolved: (notice: string) => void
}

export function FlaggedMessageCard({
  message,
  onResolved,
}: FlaggedMessageCardProps) {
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
    <li className="flex flex-col gap-2 border-b p-3 text-sm last:border-b-0">
      <p className="font-bold">
        {message.held ? 'Held, not delivered: ' : 'Delivered: '}
        {message.concerns
          .map((concern) => MESSAGE_CONCERN_LABEL[concern])
          .join(', ')}
      </p>
      <p className="max-w-prose break-words whitespace-pre-wrap">
        {message.body}
      </p>
      <dl className="flex flex-wrap gap-x-6 gap-y-1 text-muted-foreground">
        <div className="flex gap-1.5">
          <dt>From</dt>
          <dd className="text-foreground">{message.senderName}</dd>
        </div>
        <div className="flex gap-1.5">
          <dt>About</dt>
          <dd className="text-foreground">
            <Link
              to={ROUTES.listing}
              params={{ id: message.listingId }}
              className={LISTING_LINK_CLASS}
            >
              {message.listingTitle}
            </Link>
          </dd>
        </div>
        <div className="flex gap-1.5">
          <dt>Sent</dt>
          <dd className="text-foreground tabular-nums">
            <time dateTime={message.sentAt}>
              {formatDateTime(message.sentAt)}
            </time>
          </dd>
        </div>
      </dl>
      {message.held ? (
        <div className="flex flex-col gap-2">
          <Button
            variant="outline"
            onClick={release.run}
            disabled={release.isRunning}
            aria-busy={release.isRunning}
            className="w-fit"
          >
            {release.isRunning ? 'Delivering…' : 'Deliver this message'}
          </Button>
          <FormAlert message={release.error} />
        </div>
      ) : null}
    </li>
  )
}
