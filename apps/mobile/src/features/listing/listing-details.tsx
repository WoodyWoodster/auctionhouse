import type { ListingDetail } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { HAIRLINE, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const CONDITION_LABEL = 'Condition'
const LABEL_SHARE = 2
const VALUE_SHARE = 3

interface ListingDetailsProps {
  conditionLabel: string
  details: readonly ListingDetail[]
}

function DetailRow({ label, value }: { label: string; value: string }) {
  const theme = useTheme()
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={{
        flexDirection: 'row',
        gap: SPACE.lg,
        paddingVertical: SPACE.md,
        borderBottomWidth: HAIRLINE,
        borderBottomColor: theme.border,
      }}
    >
      <AppText variant="ui" tone="muted" style={{ flex: LABEL_SHARE }}>
        {label}
      </AppText>
      <AppText variant="ui" selectable style={{ flex: VALUE_SHARE }}>
        {value}
      </AppText>
    </View>
  )
}

export function ListingDetails({ conditionLabel, details }: ListingDetailsProps) {
  const theme = useTheme()
  return (
    <View style={{ gap: SPACE.md }}>
      <AppText variant="titleMd">Item details</AppText>
      <View style={{ borderTopWidth: HAIRLINE, borderTopColor: theme.border }}>
        <DetailRow label={CONDITION_LABEL} value={conditionLabel} />
        {details.map((detail) => (
          <DetailRow key={detail.key} label={detail.label} value={detail.value} />
        ))}
      </View>
    </View>
  )
}
