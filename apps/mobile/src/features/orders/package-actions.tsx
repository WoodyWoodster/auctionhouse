import {
  canConfirmDelivery,
  canReportProblem,
  type SubOrder,
} from '@auctionhouse/api-client'
import { useState } from 'react'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_SIZE, BUTTON_VARIANT } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
import { SPACE } from '@/theme/tokens'
import { useConfirmDelivery } from './queries'
import { ReportProblemForm } from './report-problem'

interface PackageActionsProps {
  orderId: string
  subOrder: SubOrder
}

export function PackageActions({ orderId, subOrder }: PackageActionsProps) {
  const [isReporting, setIsReporting] = useState(false)
  const confirm = useConfirmDelivery(orderId)
  const canConfirm = canConfirmDelivery(subOrder)
  const canReport = canReportProblem(subOrder)

  if (!canConfirm && !canReport) {
    return <Notice message={confirm.error} />
  }
  if (isReporting && canReport) {
    return (
      <ReportProblemForm
        orderId={orderId}
        subOrderId={subOrder.id}
        onCancel={() => setIsReporting(false)}
      />
    )
  }
  return (
    <View style={{ gap: SPACE.md }}>
      {canConfirm ? (
        <Button
          label="Confirm delivery"
          busyLabel="Confirming"
          size={BUTTON_SIZE.lg}
          accessibilityHint="Tells us it arrived and pays the seller"
          busy={confirm.isRunning}
          onPress={() => confirm.run(subOrder.id)}
        />
      ) : null}
      {canReport ? (
        <Button
          label="Report a problem"
          variant={BUTTON_VARIANT.outline}
          disabled={confirm.isRunning}
          onPress={() => setIsReporting(true)}
        />
      ) : null}
      <Notice message={confirm.error} />
      {canConfirm ? (
        <AppText variant="small" tone="muted">
          Confirm only when the item has arrived and is as described. Confirming
          pays the seller straight away and cannot be undone.
        </AppText>
      ) : null}
    </View>
  )
}
