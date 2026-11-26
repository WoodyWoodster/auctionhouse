import { useRouter } from '@tanstack/react-router'
import { FormAlert } from '#/components/forms/FormAlert'
import { signInSearch } from '#/lib/auth/redirect'
import {
  describeStartConversationFailure,
  startConversation,
} from '#/lib/marketplace/messaging'
import { useApiAction } from '#/lib/marketplace/use-api-action'
import { ROUTES } from '#/lib/site'
import { QUIET_ACTION_CLASS } from './quiet-action'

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
    <>
      <button
        type="button"
        onClick={open}
        disabled={starting.isRunning}
        aria-busy={starting.isRunning}
        className={QUIET_ACTION_CLASS}
      >
        {starting.isRunning ? 'Opening…' : 'Message seller'}
      </button>
      {starting.error === null ? null : (
        <div className="order-last basis-full">
          <FormAlert message={starting.error} />
        </div>
      )}
    </>
  )
}
