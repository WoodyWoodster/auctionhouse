import { PROBLEM_WINDOW_DAYS } from '@auctionhouse/domain'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon, type IconName } from '@/components/ui/icon'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

interface Point {
  icon: IconName
  title: string
  detail: string
}

const POINTS: readonly Point[] = [
  {
    icon: 'lock',
    title: 'Pay once on Stripe',
    detail: 'One secure payment, however many sellers you buy from.',
  },
  {
    icon: 'delivered',
    title: 'Sellers are paid after delivery',
    detail: `The seller is paid once you confirm delivery, or ${PROBLEM_WINDOW_DAYS} days after it arrives.`,
  },
  {
    icon: 'support',
    title: 'You can report a problem',
    detail:
      'If something is wrong, report it from your order page and the seller’s payment is paused.',
  },
]

export function BuyerReassurance() {
  const theme = useTheme()
  return (
    <View style={{ gap: SPACE.md }}>
      {POINTS.map((point) => (
        <View
          key={point.title}
          accessible
          accessibilityLabel={`${point.title}. ${point.detail}`}
          style={{ flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.md }}
        >
          <View style={{ paddingTop: SPACE.xxs }}>
            <Icon name={point.icon} color={theme.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <AppText variant="small" weight="semibold">
              {point.title}
            </AppText>
            <AppText variant="small" tone="muted">
              {point.detail}
            </AppText>
          </View>
        </View>
      ))}
    </View>
  )
}
