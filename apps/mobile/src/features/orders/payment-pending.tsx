import { useEffect, useState } from 'react'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { Card, CARD_TONE } from '@/components/ui/card'

const POLLING = { intervalMs: 2000, maxChecks: 10 } as const

export function PaymentPending({ recheck }: { recheck: () => Promise<unknown> }) {
  const [checks, setChecks] = useState(0)
  const isChecking = checks < POLLING.maxChecks

  useEffect(() => {
    if (!isChecking) {
      return
    }
    const timer = setTimeout(() => {
      void recheck().finally(() => setChecks((current) => current + 1))
    }, POLLING.intervalMs)
    return () => clearTimeout(timer)
  }, [checks, isChecking, recheck])

  return (
    <Card tone={CARD_TONE.muted} accessibilityLiveRegion="polite">
      {isChecking ? (
        <>
          <AppText variant="heading">Confirming your payment…</AppText>
          <AppText variant="detail" tone="muted">
            If you paid, this usually takes a few seconds and this screen
            updates by itself. If you left the payment page without paying, you
            have not been charged.
          </AppText>
        </>
      ) : (
        <>
          <AppText variant="heading">Payment is not confirmed yet</AppText>
          <AppText variant="detail" tone="muted">
            We have not heard from Stripe that this order was paid. If you paid,
            check again in a minute. If you did not pay, you have not been
            charged and the order will be cancelled.
          </AppText>
          <Button
            label="Check again"
            variant={BUTTON_VARIANT.outline}
            onPress={() => setChecks(0)}
          />
        </>
      )}
    </Card>
  )
}
