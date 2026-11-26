import { PROBLEM_WINDOW_DAYS } from '@auctionhouse/domain'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { APP_NAME } from '@/lib/brand'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const PROTECTION_NAME = `${APP_NAME} Protection`
const PROTECTION_PROMISE = `your payment is held until your order arrives. If something is wrong, tell us within ${PROBLEM_WINDOW_DAYS} days.`

export function BuyerReassurance() {
  const theme = useTheme()
  return (
    <View
      accessible
      accessibilityLabel={`${PROTECTION_NAME}: ${PROTECTION_PROMISE}`}
      style={{ flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.sm }}
    >
      <View style={{ paddingTop: SPACE.xxs }}>
        <Icon name="protection" color={theme.success} />
      </View>
      <AppText variant="ui" tone="muted" style={{ flex: 1 }}>
        <AppText variant="ui" weight="medium">
          {PROTECTION_NAME}:
        </AppText>{' '}
        {PROTECTION_PROMISE}
      </AppText>
    </View>
  )
}
