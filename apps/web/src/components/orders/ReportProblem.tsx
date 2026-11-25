import { LifeBuoyIcon } from 'lucide-react'
import { useState } from 'react'
import { Button } from '#/components/ui/button'
import { useFocusRequest } from '#/lib/forms/use-focus-request'
import { ReportProblemForm } from './ReportProblemForm'

interface ReportProblemProps {
  subOrderId: string
  onReported: () => void
}

export function ReportProblem({ subOrderId, onReported }: ReportProblemProps) {
  const [isOpen, setIsOpen] = useState(false)
  const trigger = useFocusRequest<HTMLButtonElement>()

  function close() {
    setIsOpen(false)
    trigger.requestFocus()
  }

  return (
    <div className="flex flex-col items-start gap-3">
      <p className="flex max-w-prose items-start gap-3 text-sm text-muted-foreground">
        <LifeBuoyIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        <span>
        Not arrived, damaged or not as described? Reporting a problem pauses
        payment to the seller until Krimsy staff review it.
        </span>
      </p>
      {isOpen ? (
        <ReportProblemForm
          subOrderId={subOrderId}
          onCancel={close}
          onReported={onReported}
        />
      ) : (
        <Button
          ref={trigger.targetRef}
          variant="outline"
          size="lg"
          onClick={() => setIsOpen(true)}
          aria-expanded={false}
          className="h-11 px-4"
        >
          Report a problem
        </Button>
      )}
    </div>
  )
}
