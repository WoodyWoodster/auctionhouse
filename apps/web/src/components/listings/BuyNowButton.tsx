import { useRouter } from '@tanstack/react-router'
import { FormAlert } from '#/components/forms/FormAlert'
import { Button } from '#/components/ui/button'
import { signInSearch } from '#/lib/auth/redirect'
import {
  describeCheckoutFailure,
  startCheckout,
} from '#/lib/marketplace/checkout'
import { useApiAction } from '#/lib/marketplace/use-api-action'
import { ROUTES } from '#/lib/site'

interface BuyNowButtonProps {
  listingId: string
  isSignedIn: boolean
}

export function BuyNowButton({ listingId, isSignedIn }: BuyNowButtonProps) {
  const router = useRouter()
  const checkout = useApiAction({
    request: () => startCheckout(listingId),
    describeFailure: describeCheckoutFailure,
    onSuccess: (url) => window.location.assign(url),
    leavesPage: true,
  })

  async function buy() {
    if (!isSignedIn) {
      await router.navigate({
        to: ROUTES.signIn,
        search: signInSearch(router.state.location.href),
      })
      return
    }
    await checkout.run()
  }

  return (
    <div className="flex flex-col gap-3">
      <Button
        size="lg"
        onClick={buy}
        disabled={checkout.isRunning}
        aria-busy={checkout.isRunning}
        className="h-12 w-full text-base"
      >
        {checkout.isRunning ? 'Starting payment…' : 'Buy now'}
      </Button>
      <FormAlert message={checkout.error} />
      <p className="text-sm text-muted-foreground">
        {isSignedIn
          ? 'You pay on a page hosted by Stripe.'
          : 'You will be asked to sign in first. You pay on a page hosted by Stripe.'}
      </p>
    </div>
  )
}
