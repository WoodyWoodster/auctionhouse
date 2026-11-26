import { PROBLEM_REPORT_LIMITS } from '@auctionhouse/api-client'
import { useState } from 'react'
import { Button, BUTTON_SIZE, BUTTON_VARIANT } from '@/components/ui/button'
import { Card, CARD_TONE } from '@/components/ui/card'
import { Notice } from '@/components/ui/notice'
import { TextField } from '@/components/ui/text-field'
import { APP_NAME } from '@/lib/brand'
import { validateProblemDescription } from './order-rules'
import { useReportProblem } from './queries'

const HINT = `Use at least ${PROBLEM_REPORT_LIMITS.descriptionMinLength} characters. The seller and ${APP_NAME} staff can read this. Sending it pauses payment to the seller until staff review it.`

interface ReportProblemFormProps {
  orderId: string
  subOrderId: string
  onCancel: () => void
}

export function ReportProblemForm({
  orderId,
  subOrderId,
  onCancel,
}: ReportProblemFormProps) {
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

  return (
    <Card tone={CARD_TONE.surface}>
      <TextField
        label="What went wrong?"
        hint={HINT}
        value={description}
        onChangeText={setDescription}
        error={fieldError}
        editable={!report.isRunning}
        autoFocus
        multiline
        maxLength={PROBLEM_REPORT_LIMITS.descriptionMaxLength}
      />
      <Notice message={report.error} />
      <Button
        label="Send report"
        busyLabel="Sending"
        size={BUTTON_SIZE.lg}
        busy={report.isRunning}
        onPress={submit}
      />
      <Button
        label="Cancel"
        variant={BUTTON_VARIANT.quiet}
        disabled={report.isRunning}
        onPress={onCancel}
      />
    </Card>
  )
}
