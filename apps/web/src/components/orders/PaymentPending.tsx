import { useEffect, useState } from 'react'
import { Button } from '#/components/ui/button'

const POLLING = { intervalMs: 2000, maxChecks: 10 } as const

export function PaymentPending({ recheck }: { recheck: () => Promise<void> }) {
  const [checks, setChecks] = useState(0)
  const isChecking = checks < POLLING.maxChecks

  useEffect(() => {
    if (!isChecking) {
      return
    }
    const timer = setTimeout(async () => {
      await recheck()
      setChecks((current) => current + 1)
    }, POLLING.intervalMs)
    return () => clearTimeout(timer)
  }, [checks, isChecking, recheck])

  return (
    <div
      role="status"
      className="rounded-2xl border border-l-4 border-l-tag bg-tag-soft p-5"
    >
      {isChecking ? (
        <>
          <p className="font-display text-xl font-bold">
            Confirming your payment…
          </p>
          <p className="mt-2 max-w-prose">
            If you paid, this usually takes a few seconds and this page
            updates by itself. If you left the payment page without paying,
            you have not been charged.
          </p>
        </>
      ) : (
        <>
          <p className="font-display text-xl font-bold">
            Payment is not confirmed yet
          </p>
          <p className="mt-2 mb-4 max-w-prose">
            We have not heard from Stripe that this order was paid. If you
            paid, check again in a minute. If you did not pay, you have not
            been charged and the order will be cancelled.
          </p>
          <Button
            variant="outline"
            size="lg"
            onClick={() => setChecks(0)}
            className="h-11 px-4"
          >
            Check again
          </Button>
        </>
      )}
    </div>
  )
}
