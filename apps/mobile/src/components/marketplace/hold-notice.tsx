import type { HoldDetails } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

export function HoldNotice({ hold }: { hold: HoldDetails }) {
  const theme = useTheme()
  return (
    <View
      style={{
        gap: SPACE.sm,
        padding: SPACE.lg,
        borderRadius: RADIUS.xl,
        borderCurve: 'continuous',
        backgroundColor: theme.tagSoft,
      }}
    >
      <View style={{ flexDirection: 'row', gap: SPACE.sm, alignItems: 'center' }}>
        <Icon name="warning" color={theme.tagSoftForeground} />
        <AppText variant="label" weight="bold" style={{ flex: 1 }}>
          {hold.title}
        </AppText>
      </View>
      <AppText variant="detail">{hold.summary}</AppText>
      {hold.description === null ? null : (
        <View style={{ gap: SPACE.xxs }}>
          <AppText variant="small" tone="muted">
            {hold.descriptionLabel}
          </AppText>
          <AppText variant="detail" selectable>
            {hold.description}
          </AppText>
        </View>
      )}
    </View>
  )
}
