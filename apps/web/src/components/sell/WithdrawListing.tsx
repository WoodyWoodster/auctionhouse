import { useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { Button } from '#/components/ui/button'
import {
  describeWithdrawFailure,
  withdrawListing,
} from '#/lib/marketplace/selling'
import { useApiAction } from '#/lib/marketplace/use-api-action'

interface WithdrawCopy {
  readonly trigger: string
  readonly question: string
  readonly confirm: string
}

const DRAFT_COPY: WithdrawCopy = {
  trigger: 'Discard draft',
  question: 'Discard this draft? It cannot be brought back.',
  confirm: 'Discard draft',
}

const ON_SALE_COPY: WithdrawCopy = {
  trigger: 'Take off sale',
  question:
    'Take this listing off sale? Buyers will no longer see it, and it cannot be put back on sale.',
  confirm: 'Take off sale',
}

export function WithdrawListing({
  listingId,
  isDraft,
}: {
  listingId: string
  isDraft: boolean
}) {
  const router = useRouter()
  const [isAsking, setIsAsking] = useState(false)
  const copy = isDraft ? DRAFT_COPY : ON_SALE_COPY
  const withdraw = useApiAction({
    request: () => withdrawListing(listingId),
    describeFailure: describeWithdrawFailure,
    onSuccess: () => router.invalidate(),
    onFailure: () => router.invalidate(),
  })

  if (!isAsking) {
    return (
      <Button
        variant="ghost"
        onClick={() => setIsAsking(true)}
        className="h-11 w-fit px-3 text-muted-foreground"
      >
        {copy.trigger}
      </Button>
    )
  }

  return (
    <div
      role="group"
      aria-label={copy.trigger}
      aria-busy={withdraw.isRunning}
      className="flex flex-col gap-3 rounded-xl border bg-muted/40 p-4"
    >
      <p className="text-sm font-medium">{copy.question}</p>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="destructive"
          onClick={withdraw.run}
          disabled={withdraw.isRunning}
          aria-busy={withdraw.isRunning}
          className="h-11 px-5"
        >
          {withdraw.isRunning ? 'Removing…' : copy.confirm}
        </Button>
        <Button
          variant="outline"
          autoFocus
          onClick={() => setIsAsking(false)}
          disabled={withdraw.isRunning}
          className="h-11 px-5"
        >
          Keep it
        </Button>
      </div>
      <FormAlert message={withdraw.error} />
    </div>
  )
}
