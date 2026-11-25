import type { ListingDetail } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

export function ListingDetails({ details }: { details: readonly ListingDetail[] }) {
  const theme = useTheme()
  if (details.length === 0) {
    return null
  }
  return (
    <View style={{ gap: SPACE.sm }}>
      <AppText variant="title">Item details</AppText>
      {details.map((detail) => (
        <View
          key={detail.key}
          accessible
          accessibilityLabel={`${detail.label}: ${detail.value}`}
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            gap: SPACE.md,
            paddingVertical: SPACE.sm,
            borderBottomWidth: 1,
            borderBottomColor: theme.border,
          }}
        >
          <AppText tone="muted" style={{ flexShrink: 1 }}>
            {detail.label}
          </AppText>
          <AppText selectable style={{ flexShrink: 1, textAlign: 'right' }}>
            {detail.value}
          </AppText>
        </View>
      ))}
    </View>
  )
}
