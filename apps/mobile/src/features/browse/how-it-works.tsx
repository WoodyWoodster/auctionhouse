import { Text, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Card, CARD_TONE } from '@/components/ui/card'
import { useTypeface } from '@/theme/fonts'
import { FONT_SIZE, RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const STEPS = [
  {
    title: 'Add items from any seller',
    detail: 'A guitar from one shop and a mug from another go in the same cart.',
  },
  {
    title: 'Pay once',
    detail: 'One total, one secure payment on a page hosted by Stripe.',
  },
  {
    title: 'Each seller ships to you',
    detail: 'Sellers are paid after delivery, and you can report a problem.',
  },
] as const

const MARKER_SIZE = 36

export function HowItWorks() {
  const theme = useTheme()
  const typeface = useTypeface()
  return (
    <Card tone={CARD_TONE.muted} style={{ padding: SPACE.xl, gap: SPACE.lg }}>
      <AppText variant="title">One cart, many sellers</AppText>
      {STEPS.map((step, index) => (
        <View
          key={step.title}
          accessible
          accessibilityLabel={`Step ${index + 1}. ${step.title}. ${step.detail}`}
          style={{ flexDirection: 'row', gap: SPACE.lg }}
        >
          <View
            style={{
              width: MARKER_SIZE,
              height: MARKER_SIZE,
              borderRadius: RADIUS.pill,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.tag,
            }}
          >
            <Text
              allowFontScaling={false}
              style={[
                typeface('display'),
                { fontSize: FONT_SIZE.lead, color: theme.tagForeground },
              ]}
            >
              {index + 1}
            </Text>
          </View>
          <View style={{ flex: 1, gap: SPACE.xxs }}>
            <AppText variant="label">{step.title}</AppText>
            <AppText variant="detail" tone="muted">
              {step.detail}
            </AppText>
          </View>
        </View>
      ))}
    </Card>
  )
}
