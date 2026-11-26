import type { HoldDetails } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Card, CARD_TONE } from '@/components/ui/card'
import { Icon } from '@/components/ui/icon'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

export function HoldNotice({ hold }: { hold: HoldDetails }) {
  const theme = useTheme()
  return (
    <Card tone={CARD_TONE.surface} style={{ gap: SPACE.sm }}>
      <View style={{ flexDirection: 'row', gap: SPACE.sm, alignItems: 'center' }}>
        <Icon name="warning" color={theme.warning} />
        <AppText variant="ui" weight="semibold" style={{ flex: 1 }}>
          {hold.title}
        </AppText>
      </View>
      <AppText variant="ui">{hold.summary}</AppText>
      {hold.description === null ? null : (
        <View style={{ gap: SPACE.xxs }}>
          <AppText variant="small" tone="muted">
            {hold.descriptionLabel}
          </AppText>
          <AppText variant="ui" selectable>
            {hold.description}
          </AppText>
        </View>
      )}
    </Card>
  )
}
