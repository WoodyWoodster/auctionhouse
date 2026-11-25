import { useRouter } from '@tanstack/react-router'
import { MessageCircleIcon } from 'lucide-react'
import { FormAlert } from '#/components/forms/FormAlert'
import { Button } from '#/components/ui/button'
import { signInSearch } from '#/lib/auth/redirect'
import {
  describeStartConversationFailure,
  startConversation,
} from '#/lib/marketplace/messaging'
import { useApiAction } from '#/lib/marketplace/use-api-action'
import { ROUTES } from '#/lib/site'

interface MessageSellerButtonProps {
  listingId: string
  isSignedIn: boolean
}

export function MessageSellerButton({
  listingId,
  isSignedIn,
}: MessageSellerButtonProps) {
  const router = useRouter()
  const starting = useApiAction({
    request: () => startConversation(listingId),
    describeFailure: describeStartConversationFailure,
    onSuccess: (id) =>
      router.navigate({ to: ROUTES.conversation, params: { id } }),
    leavesPage: true,
  })

  async function open() {
    if (!isSignedIn) {
      await router.navigate({
        to: ROUTES.signIn,
        search: signInSearch(router.state.location.href),
      })
      return
    }
    await starting.run()
  }

  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="outline"
        size="lg"
        onClick={open}
        disabled={starting.isRunning}
        aria-busy={starting.isRunning}
        className="h-11 w-full"
      >
        <MessageCircleIcon aria-hidden="true" />
        {starting.isRunning ? 'Opening…' : 'Message the seller'}
      </Button>
      <FormAlert message={starting.error} />
    </div>
  )
}
