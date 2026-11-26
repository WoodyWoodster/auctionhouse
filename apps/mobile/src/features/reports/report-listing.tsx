import { useState } from 'react'
import { Modal, View } from 'react-native'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { Notice, NOTICE_KIND, type NoticeKind } from '@/components/ui/notice'
import { useRequireSignIn } from '@/features/auth/use-require-sign-in'
import { SPACE } from '@/theme/tokens'
import { ReportListingForm } from './report-listing-form'
import {
  REPORT_OUTCOME,
  REPORT_OUTCOME_MESSAGE,
  type ReportOutcome,
} from './report-messages'

const OUTCOME_NOTICE: Record<ReportOutcome, NoticeKind> = {
  [REPORT_OUTCOME.sent]: NOTICE_KIND.success,
  [REPORT_OUTCOME.alreadyReported]: NOTICE_KIND.status,
}

export function ReportListing({ listingId }: { listingId: string }) {
  const requireSignIn = useRequireSignIn()
  const [isOpen, setIsOpen] = useState(false)
  const [outcome, setOutcome] = useState<ReportOutcome | null>(null)

  function finish(next: ReportOutcome) {
    setOutcome(next)
    setIsOpen(false)
  }

  return (
    <View>
      {outcome === null ? (
        <Button
          label="Report this listing"
          variant={BUTTON_VARIANT.quiet}
          onPress={() => requireSignIn(() => setIsOpen(true))}
          style={{ alignSelf: 'flex-start', marginLeft: -SPACE.sm }}
        />
      ) : (
        <Notice
          kind={OUTCOME_NOTICE[outcome]}
          message={REPORT_OUTCOME_MESSAGE[outcome]}
        />
      )}
      <Modal
        visible={isOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsOpen(false)}
      >
        {isOpen ? (
          <ReportListingForm
            listingId={listingId}
            onCancel={() => setIsOpen(false)}
            onFinished={finish}
          />
        ) : null}
      </Modal>
    </View>
  )
}
