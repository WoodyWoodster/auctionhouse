import { View, type ViewStyle } from 'react-native'
import { AppText, type TextTone } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { HAIRLINE, ICON_SIZE, RADIUS, SPACE, type Theme } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { type ProgressStep, STEP_STATE, type StepState } from './purchase-progress'

const MARKER_SIZE = 28

const STATE_PREFIX: Record<StepState, string> = {
  [STEP_STATE.done]: 'Done',
  [STEP_STATE.current]: 'Now',
  [STEP_STATE.upcoming]: 'Later',
}

const NUMBER_TONE: Record<StepState, TextTone> = {
  [STEP_STATE.done]: 'onPrimary',
  [STEP_STATE.current]: 'default',
  [STEP_STATE.upcoming]: 'subtle',
}

function markerStyle(state: StepState, theme: Theme): ViewStyle {
  if (state === STEP_STATE.done) {
    return { borderColor: theme.primary, backgroundColor: theme.primary }
  }
  return {
    borderColor: state === STEP_STATE.current ? theme.primary : theme.borderStrong,
    backgroundColor: theme.background,
  }
}

interface ProgressStepsProps {
  label: string
  steps: readonly ProgressStep[]
}

export function ProgressSteps({ label, steps }: ProgressStepsProps) {
  const theme = useTheme()
  const summary = steps
    .map((step) => `${STATE_PREFIX[step.state]}: ${step.label}`)
    .join('. ')
  return (
    <View
      accessible
      accessibilityLabel={`${label}. ${summary}`}
      style={{ flexDirection: 'row' }}
    >
      {steps.map((step, index) => (
        <View key={step.label} style={{ flex: 1, gap: SPACE.sm, paddingRight: SPACE.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACE.xs }}>
            <View
              style={[
                {
                  width: MARKER_SIZE,
                  height: MARKER_SIZE,
                  borderRadius: RADIUS.full,
                  borderWidth: HAIRLINE,
                  alignItems: 'center',
                  justifyContent: 'center',
                },
                markerStyle(step.state, theme),
              ]}
            >
              {step.state === STEP_STATE.done ? (
                <Icon
                  name="check"
                  size={ICON_SIZE.sm}
                  color={theme.primaryForeground}
                />
              ) : (
                <AppText
                  variant="caption"
                  weight="semibold"
                  tabular
                  allowFontScaling={false}
                  tone={NUMBER_TONE[step.state]}
                >
                  {index + 1}
                </AppText>
              )}
            </View>
            {index === steps.length - 1 ? null : (
              <View
                style={{
                  flex: 1,
                  height: HAIRLINE,
                  backgroundColor:
                    step.state === STEP_STATE.done
                      ? theme.primary
                      : theme.borderStrong,
                }}
              />
            )}
          </View>
          <AppText
            variant="small"
            tone={step.state === STEP_STATE.upcoming ? 'muted' : 'default'}
            weight={step.state === STEP_STATE.current ? 'semibold' : 'regular'}
          >
            {step.label}
          </AppText>
        </View>
      ))}
    </View>
  )
}
