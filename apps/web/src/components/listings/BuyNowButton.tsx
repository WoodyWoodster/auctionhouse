import { FormAlert } from '#/components/forms/FormAlert'
import { Button } from '#/components/ui/button'
import { useBuyNow } from '#/lib/marketplace/use-buy-now'

interface BuyNowButtonProps {
  listingId: string
  isSignedIn: boolean
}

export function BuyNowButton({ listingId, isSignedIn }: BuyNowButtonProps) {
  const buyNow = useBuyNow(listingId, isSignedIn)

  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="outline"
        size="lg"
        onClick={buyNow.buy}
        disabled={buyNow.isRunning}
        aria-busy={buyNow.isRunning}
        className="w-full"
      >
        {buyNow.isRunning ? buyNow.runningLabel : 'Buy now'}
      </Button>
      <FormAlert message={buyNow.error} />
    </div>
  )
}
