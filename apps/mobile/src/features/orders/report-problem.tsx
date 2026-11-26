import { PROBLEM_REPORT_LIMITS } from '@auctionhouse/api-client'
import { useState } from 'react'
import { View } from 'react-native'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
import { TextField } from '@/components/ui/text-field'
import { APP_NAME } from '@/lib/brand'
import { SPACE } from '@/theme/tokens'
import { validateProblemDescription } from './order-rules'
import { useReportProblem } from './queries'

interface ReportProblemProps {
  orderId: string
  subOrderId: string
}

export function ReportProblem({ orderId, subOrderId }: ReportProblemProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [description, setDescription] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const report = useReportProblem(orderId, subOrderId)

  function submit() {
    const problem = validateProblemDescription(description)
    setFieldError(problem)
    if (problem === null) {
      report.run(description.trim())
    }
  }

  if (!isOpen) {
    return (
      <Button
        label="Report a problem"
        icon="support"
        variant={BUTTON_VARIANT.outline}
        onPress={() => setIsOpen(true)}
      />
    )
  }
  return (
    <View style={{ gap: SPACE.md }}>
      <TextField
        label="What went wrong?"
        hint={`The seller and ${APP_NAME} staff can read this. Sending it pauses payment to the seller until staff review it.`}
        value={description}
        onChangeText={setDescription}
        error={fieldError}
        multiline
        maxLength={PROBLEM_REPORT_LIMITS.descriptionMaxLength}
      />
      <Notice message={report.error} />
      <Button
        label="Send report"
        busyLabel="Sending"
        variant={BUTTON_VARIANT.destructive}
        busy={report.isRunning}
        onPress={submit}
      />
      <Button
        label="Cancel"
        variant={BUTTON_VARIANT.plain}
        onPress={() => setIsOpen(false)}
      />
    </View>
  )
}
