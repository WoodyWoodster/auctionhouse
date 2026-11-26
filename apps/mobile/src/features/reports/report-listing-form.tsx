import { API_PATH, REPORT_REASON_LABEL } from '@auctionhouse/api-client'
import { MAX_REPORT_DETAILS_LENGTH, ReportReason } from '@auctionhouse/domain'
import { useState } from 'react'
import { ScrollView, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_SIZE, BUTTON_VARIANT } from '@/components/ui/button'
import { CHOICE_MODE, ChoiceList } from '@/components/ui/choice-list'
import { Notice } from '@/components/ui/notice'
import { TextField } from '@/components/ui/text-field'
import { api } from '@/lib/api/client'
import { ignoreBody } from '@/lib/api/http'
import { useApiMutation } from '@/lib/query/use-api-mutation'
import { HAIRLINE, LAYOUT, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import {
  DETAILS_TOO_LONG,
  describeReportFailure,
  isAlreadyReported,
  REASON_REQUIRED,
  REPORT_OUTCOME,
  REPORT_PRIVACY_NOTE,
  type ReportOutcome,
} from './report-messages'

const REASONS = Object.values(ReportReason)
const REASON_CHOICES = REASONS.map((value) => ({
  value,
  label: REPORT_REASON_LABEL[value],
}))

interface ReportInput {
  reason: ReportReason
  details: string
}

interface ReportListingFormProps {
  listingId: string
  onCancel: () => void
  onFinished: (outcome: ReportOutcome) => void
}

export function ReportListingForm({
  listingId,
  onCancel,
  onFinished,
}: ReportListingFormProps) {
  const theme = useTheme()
  const [reason, setReason] = useState<ReportReason | null>(null)
  const [details, setDetails] = useState('')
  const [reasonError, setReasonError] = useState<string | null>(null)
  const [detailsError, setDetailsError] = useState<string | null>(null)
  const report = useApiMutation({
    request: (input: ReportInput) =>
      api.post(API_PATH.listingReports(listingId), input, ignoreBody),
    describeFailure: describeReportFailure,
    onSuccess: () => onFinished(REPORT_OUTCOME.sent),
    onFailure: (failure) => {
      if (isAlreadyReported(failure)) {
        onFinished(REPORT_OUTCOME.alreadyReported)
      }
    },
  })

  function choose(value: string) {
    setReason(REASONS.find((item) => item === value) ?? null)
    setReasonError(null)
  }

  function submit() {
    const trimmed = details.trim()
    const isTooLong = trimmed.length > MAX_REPORT_DETAILS_LENGTH
    setReasonError(reason === null ? REASON_REQUIRED : null)
    setDetailsError(isTooLong ? DETAILS_TOO_LONG : null)
    if (reason !== null && !isTooLong) {
      report.run({ reason, details: trimmed })
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: LAYOUT.gutter,
          paddingTop: SPACE.lg,
          paddingBottom: SPACE.sm,
          borderBottomWidth: HAIRLINE,
          borderBottomColor: theme.border,
        }}
      >
        <AppText variant="titleLg">Report this listing</AppText>
        <Button label="Cancel" variant={BUTTON_VARIANT.quiet} onPress={onCancel} />
      </View>
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: LAYOUT.gutter,
          paddingBottom: SPACE.xxl,
          gap: SPACE.xl,
        }}
      >
        <View style={{ gap: SPACE.sm }}>
          <ChoiceList
            label="What is wrong with this listing?"
            mode={CHOICE_MODE.single}
            choices={REASON_CHOICES}
            selected={reason === null ? [] : [reason]}
            onToggle={choose}
          />
          <Notice message={reasonError} />
        </View>
        <TextField
          label="Details (optional)"
          hint={REPORT_PRIVACY_NOTE}
          value={details}
          onChangeText={setDetails}
          error={detailsError}
          multiline
          maxLength={MAX_REPORT_DETAILS_LENGTH}
        />
        <View style={{ gap: SPACE.md }}>
          <Notice
            message={
              report.failure !== null && isAlreadyReported(report.failure)
                ? null
                : report.error
            }
          />
          <Button
            label="Send report"
            busyLabel="Sending"
            size={BUTTON_SIZE.lg}
            busy={report.isRunning}
            onPress={submit}
          />
        </View>
      </ScrollView>
    </View>
  )
}
