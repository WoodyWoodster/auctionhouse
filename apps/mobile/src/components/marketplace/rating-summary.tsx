import type { ReviewSummary } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { ICON_SIZE, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { describeRating, showsRating } from './rating'

export function RatingSummary({ summary }: { summary: ReviewSummary }) {
  const theme = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACE.xs }}>
      {showsRating(summary) ? (
        <Icon name="star" color={theme.star} size={ICON_SIZE.sm} />
      ) : null}
      <AppText variant="small" tone="muted" tabular style={{ flexShrink: 1 }}>
        {describeRating(summary)}
      </AppText>
    </View>
  )
}
