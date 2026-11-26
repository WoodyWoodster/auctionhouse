import { PROBLEM_WINDOW_DAYS } from '@auctionhouse/domain'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { APP_NAME } from '@/lib/brand'
import { HAIRLINE, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const STEPS = [
  {
    title: 'Add finds from any shop',
    detail: 'Everything goes in one cart, whoever is selling it.',
  },
  {
    title: 'Pay once',
    detail: 'You see one total, shipping included, before you pay.',
  },
  {
    title: 'Each seller ships to you',
    detail: `You are covered until it arrives: your payment is held, and you have ${PROBLEM_WINDOW_DAYS} days to tell us if something is wrong.`,
  },
] as const

const NUMBER_WIDTH = SPACE.lg

export function HowItWorks() {
  const theme = useTheme()
  return (
    <View style={{ gap: SPACE.md }}>
      <AppText variant="titleMd">How {APP_NAME} works</AppText>
      <View>
        {STEPS.map((step, index) => (
          <View
            key={step.title}
            accessible
            accessibilityLabel={`Step ${index + 1}. ${step.title}. ${step.detail}`}
            style={{
              flexDirection: 'row',
              gap: SPACE.md,
              paddingVertical: SPACE.md,
              borderTopWidth: HAIRLINE,
              borderTopColor: theme.border,
            }}
          >
            <AppText weight="semibold" tabular style={{ width: NUMBER_WIDTH }}>
              {index + 1}
            </AppText>
            <View style={{ flex: 1, gap: SPACE.xxs }}>
              <AppText weight="semibold">{step.title}</AppText>
              <AppText variant="ui" tone="muted">
                {step.detail}
              </AppText>
            </View>
          </View>
        ))}
      </View>
    </View>
  )
}
