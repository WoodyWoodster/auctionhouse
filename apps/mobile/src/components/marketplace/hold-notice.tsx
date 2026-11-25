import type { HoldDetails } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

export function HoldNotice({ hold }: { hold: HoldDetails }) {
  const theme = useTheme()
  return (
    <View style={{ gap: SPACE.xs }}>
      <View style={{ flexDirection: 'row', gap: SPACE.sm, alignItems: 'center' }}>
        <Icon name="warning" color={theme.tag} />
        <AppText variant="label" style={{ flex: 1 }}>
          {hold.title}
        </AppText>
      </View>
      <AppText>{hold.summary}</AppText>
      {hold.description === null ? null : (
        <>
          <AppText variant="caption" tone="muted">
            {hold.descriptionLabel}
          </AppText>
          <AppText selectable>{hold.description}</AppText>
        </>
      )}
    </View>
  )
}
