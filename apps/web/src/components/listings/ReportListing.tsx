import { useRouter } from '@tanstack/react-router'
import { FlagIcon } from 'lucide-react'
import { useState } from 'react'
import { Button } from '#/components/ui/button'
import { signInSearch } from '#/lib/auth/redirect'
import { useFocusRequest } from '#/lib/forms/use-focus-request'
import {
  REPORT_OUTCOME_MESSAGE,
  type ReportOutcome,
} from '#/lib/marketplace/reports'
import { ROUTES } from '#/lib/site'
import { ReportListingForm } from './ReportListingForm'

interface ReportListingProps {
  listingId: string
  isSignedIn: boolean
}

export function ReportListing({ listingId, isSignedIn }: ReportListingProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [outcome, setOutcome] = useState<ReportOutcome | null>(null)
  const trigger = useFocusRequest<HTMLButtonElement>()
  const result = useFocusRequest<HTMLParagraphElement>()

  async function open() {
    if (!isSignedIn) {
      await router.navigate({
        to: ROUTES.signIn,
        search: signInSearch(router.state.location.href),
      })
      return
    }
    setIsOpen(true)
  }

  function close() {
    setIsOpen(false)
    trigger.requestFocus()
  }

  function finish(next: ReportOutcome) {
    setOutcome(next)
    result.requestFocus()
  }

  if (outcome !== null) {
    return (
      <p
        ref={result.targetRef}
        tabIndex={-1}
        role="status"
        className="rounded-sm text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {REPORT_OUTCOME_MESSAGE[outcome]}
      </p>
    )
  }

  return isOpen ? (
    <section
      aria-label="Report this listing"
      className="rounded-2xl border bg-card p-5"
    >
      <ReportListingForm
        listingId={listingId}
        onCancel={close}
        onFinished={finish}
      />
    </section>
  ) : (
    <Button
      ref={trigger.targetRef}
      variant="link"
      onClick={open}
      aria-expanded={false}
      className="h-11 self-center px-2 font-medium text-muted-foreground"
    >
      <FlagIcon aria-hidden="true" />
      Report this listing
    </Button>
  )
}
