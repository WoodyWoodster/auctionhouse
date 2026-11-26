import {
  API_ERROR,
  API_PATH,
  type ApiFailure,
  type ApiMessages,
  describeApiFailure,
  REPORT_REASON_LABEL,
} from '@auctionhouse/api-client'
import { MAX_REPORT_DETAILS_LENGTH, ReportReason } from '@auctionhouse/domain'
import { useState } from 'react'
import { Modal, ScrollView, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_SIZE, BUTTON_VARIANT } from '@/components/ui/button'
import { CHOICE_MODE, ChoiceList } from '@/components/ui/choice-list'
import { Notice, NOTICE_KIND } from '@/components/ui/notice'
import { TextField } from '@/components/ui/text-field'
import { useRequireSignIn } from '@/features/auth/use-require-sign-in'
import { api } from '@/lib/api/client'
import { ignoreBody } from '@/lib/api/http'
import { APP_NAME } from '@/lib/brand'
import { useApiMutation } from '@/lib/query/use-api-mutation'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const SENT_MESSAGE = `Thank you. Your report was sent to ${APP_NAME} staff, who will review this listing.`
const ALREADY_REPORTED_MESSAGE =
  'You have already reported this listing. Staff are reviewing your report, so there is no need to send it again.'

const REPORT_MESSAGES: ApiMessages = {
  [API_ERROR.listingNotFound]:
    'This listing is no longer on sale, so it cannot be reported here.',
  [API_ERROR.tooManyAttempts]:
    'You are sending reports too quickly. Wait a minute, then try again.',
}
const REPORT_FALLBACK =
  'Your report could not be sent right now. Try again in a moment.'

function describeFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, REPORT_MESSAGES, REPORT_FALLBACK)
}

interface ReportInput {
  reason: ReportReason
  details: string
}

export function ReportListing({ listingId }: { listingId: string }) {
  const theme = useTheme()
  const requireSignIn = useRequireSignIn()
  const [isOpen, setIsOpen] = useState(false)
  const [reason, setReason] = useState<ReportReason | null>(null)
  const [details, setDetails] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const report = useApiMutation({
    request: (input: ReportInput) =>
      api.post(API_PATH.listingReports(listingId), input, ignoreBody),
    describeFailure,
    onSuccess: () => setIsOpen(false),
    onFailure: (failure) => {
      if (failure.code === API_ERROR.reportExists) {
        setIsOpen(false)
      }
    },
  })
  const wasAlreadyReported = report.failure?.code === API_ERROR.reportExists
  const outcome = report.isDone
    ? SENT_MESSAGE
    : wasAlreadyReported
      ? ALREADY_REPORTED_MESSAGE
      : null

  function submit() {
    if (reason === null) {
      setFieldError('Choose a reason.')
      return
    }
    if (details.trim().length > MAX_REPORT_DETAILS_LENGTH) {
      setFieldError(`Use ${MAX_REPORT_DETAILS_LENGTH} characters or fewer.`)
      return
    }
    setFieldError(null)
    report.run({ reason, details: details.trim() })
  }

  return (
    <View style={{ gap: SPACE.sm }}>
      {outcome === null ? (
        <Button
          label="Report this listing"
          variant={BUTTON_VARIANT.plain}
          onPress={() => requireSignIn(() => setIsOpen(true))}
          style={{ alignSelf: 'flex-start' }}
        />
      ) : (
        <Notice kind={NOTICE_KIND.status} message={outcome} />
      )}
      <Modal
        visible={isOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsOpen(false)}
      >
        <ScrollView
          style={{ backgroundColor: theme.background }}
          contentContainerStyle={{
            padding: SPACE.lg,
            paddingBottom: SPACE.xxl,
            gap: SPACE.lg,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <AppText variant="title">Report this listing</AppText>
          <AppText variant="detail" tone="muted">
            Only {APP_NAME} staff read this. The seller is not told who reported
            the listing.
          </AppText>
          <ChoiceList
            label="Reason"
            mode={CHOICE_MODE.single}
            choices={Object.values(ReportReason).map((value) => ({
              value,
              label: REPORT_REASON_LABEL[value],
            }))}
            selected={reason === null ? [] : [reason]}
            onToggle={(value) =>
              setReason(
                Object.values(ReportReason).find((item) => item === value) ?? null,
              )
            }
          />
          <TextField
            label="Details (optional)"
            value={details}
            onChangeText={setDetails}
            multiline
            maxLength={MAX_REPORT_DETAILS_LENGTH}
          />
          <Notice message={fieldError ?? (wasAlreadyReported ? null : report.error)} />
          <Button
            label="Send report"
            busyLabel="Sending"
            size={BUTTON_SIZE.lg}
            busy={report.isRunning}
            onPress={submit}
          />
          <Button
            label="Cancel"
            size={BUTTON_SIZE.lg}
            variant={BUTTON_VARIANT.outline}
            onPress={() => setIsOpen(false)}
          />
        </ScrollView>
      </Modal>
    </View>
  )
}
