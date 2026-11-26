import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_SIZE } from '@/components/ui/button'
import { Card, CARD_TONE } from '@/components/ui/card'
import { Notice } from '@/components/ui/notice'
import { RADIUS, SPACE } from '@/theme/tokens'

interface ConfirmDeliveryProps {
  isConfirming: boolean
  error: string | null
  onConfirm: () => void
}

export function ConfirmDelivery({
  isConfirming,
  error,
  onConfirm,
}: ConfirmDeliveryProps) {
  return (
    <Card tone={CARD_TONE.soft} style={{ borderRadius: RADIUS.xl }}>
      <View style={{ gap: SPACE.xs }}>
        <AppText variant="heading">Has it arrived?</AppText>
        <AppText variant="small">
          Confirm only when the item has arrived and is as described. Confirming
          pays the seller straight away and cannot be undone.
        </AppText>
      </View>
      <Button
        label="Confirm delivery"
        busyLabel="Confirming"
        icon="delivered"
        size={BUTTON_SIZE.lg}
        accessibilityHint="Tells us it arrived and pays the seller"
        busy={isConfirming}
        onPress={onConfirm}
      />
      <Notice message={error} />
    </Card>
  )
}
