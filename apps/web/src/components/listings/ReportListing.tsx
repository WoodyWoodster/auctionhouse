import { useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { Panel } from '#/components/common/Panel'
import { signInSearch } from '#/lib/auth/redirect'
import { useFocusRequest } from '#/lib/forms/use-focus-request'
import {
  REPORT_OUTCOME_MESSAGE,
  type ReportOutcome,
} from '#/lib/marketplace/reports'
import { ROUTES } from '#/lib/site'
import { ReportListingForm } from './ReportListingForm'

const TRIGGER_CLASS =
  'inline-flex min-h-11 items-center rounded-sm type-small text-muted-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground sm:min-h-8'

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
        className="rounded-sm type-ui text-muted-foreground"
      >
        {REPORT_OUTCOME_MESSAGE[outcome]}
      </p>
    )
  }

  return isOpen ? (
    <Panel as="section" aria-label="Report this listing">
      <ReportListingForm
        listingId={listingId}
        onCancel={close}
        onFinished={finish}
      />
    </Panel>
  ) : (
    <button
      ref={trigger.targetRef}
      type="button"
      onClick={open}
      aria-expanded={false}
      className={TRIGGER_CLASS}
    >
      Report this listing
    </button>
  )
}
