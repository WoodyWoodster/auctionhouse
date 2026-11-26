import { useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { Button } from '#/components/ui/button'
import { useFocusRequest } from '#/lib/forms/use-focus-request'
import {
  confirmDelivery,
  describeConfirmFailure,
} from '#/lib/marketplace/buying'
import { useApiAction } from '#/lib/marketplace/use-api-action'
import { canConfirmDelivery, canReportProblem } from '@auctionhouse/api-client'
import type { SubOrder } from '@auctionhouse/api-client'
import { ReportProblemForm } from './ReportProblemForm'

interface PackageActionsProps {
  subOrder: SubOrder
  onChanged: () => void
}

export function PackageActions({ subOrder, onChanged }: PackageActionsProps) {
  const router = useRouter()
  const [isReporting, setIsReporting] = useState(false)
  const reportTrigger = useFocusRequest<HTMLButtonElement>()
  const canConfirm = canConfirmDelivery(subOrder)
  const canReport = canReportProblem(subOrder)
  const confirm = useApiAction({
    request: () => confirmDelivery(subOrder.id),
    describeFailure: describeConfirmFailure,
    onSuccess: async () => {
      await router.invalidate()
      onChanged()
    },
    onFailure: () => router.invalidate(),
  })

  function closeReport() {
    setIsReporting(false)
    reportTrigger.requestFocus()
  }

  if (!canConfirm && !canReport) {
    return null
  }

  if (isReporting) {
    return (
      <ReportProblemForm
        subOrderId={subOrder.id}
        onCancel={closeReport}
        onReported={onChanged}
      />
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        {canConfirm ? (
          <Button
            onClick={confirm.run}
            disabled={confirm.isRunning}
            aria-busy={confirm.isRunning}
          >
            {confirm.isRunning ? 'Confirming…' : 'Confirm delivery'}
          </Button>
        ) : null}
        {canReport ? (
          <Button
            ref={reportTrigger.targetRef}
            variant="outline"
            onClick={() => setIsReporting(true)}
            disabled={confirm.isRunning}
            aria-expanded={false}
          >
            Report a problem
          </Button>
        ) : null}
      </div>
      <FormAlert message={confirm.error} />
      {canConfirm ? (
        <p className="max-w-prose type-small text-muted-foreground">
          Confirm only when the item has arrived and is as described.
          Confirming pays the seller straight away and cannot be undone.
        </p>
      ) : null}
    </div>
  )
}
