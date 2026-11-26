import { TRACKING_LIMITS } from '@auctionhouse/api-client'
import { useState } from 'react'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_SIZE } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
import { TextField } from '@/components/ui/text-field'
import { SPACE } from '@/theme/tokens'
import { useShipSale, validateTrackingNumber } from './selling'

interface ShipFormProps {
  subOrderId: string
  note: string
}

export function ShipForm({ subOrderId, note }: ShipFormProps) {
  const [trackingNumber, setTrackingNumber] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const ship = useShipSale(subOrderId)

  function submit() {
    const problem = validateTrackingNumber(trackingNumber)
    setFieldError(problem)
    if (problem === null) {
      ship.run(trackingNumber.trim())
    }
  }

  return (
    <View style={{ gap: SPACE.md }}>
      <AppText variant="ui">{note}</AppText>
      <TextField
        label="Tracking number"
        hint="Enter it once the parcel is with the carrier. The buyer sees it straight away."
        value={trackingNumber}
        onChangeText={setTrackingNumber}
        error={fieldError}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={TRACKING_LIMITS.maxLength}
      />
      <Notice message={ship.error} />
      <Button
        label="Mark as shipped"
        busyLabel="Saving"
        size={BUTTON_SIZE.lg}
        busy={ship.isRunning}
        onPress={submit}
      />
    </View>
  )
}
