import { useEffect, useState } from 'react'
import { CALLOUT_TONE, Callout } from '#/components/common/Callout'
import { Button } from '#/components/ui/button'

const POLLING = { intervalMs: 2000, maxChecks: 10 } as const
const CALLOUT_ROLE = 'status'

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

  return isChecking ? (
    <Callout role={CALLOUT_ROLE} title="Confirming your payment…">
      If you paid, this usually takes a few seconds and this page updates by
      itself. If you left the payment page without paying, you have not been
      charged.
    </Callout>
  ) : (
    <Callout
      tone={CALLOUT_TONE.warning}
      role={CALLOUT_ROLE}
      title="Payment is not confirmed yet"
    >
      <p>
        We have not received confirmation that this order was paid. If you
        paid, check again in a minute. If you did not pay, you have not been
        charged and the order will be cancelled.
      </p>
      <Button variant="outline" size="sm" onClick={() => setChecks(0)}>
        Check again
      </Button>
    </Callout>
  )
}
