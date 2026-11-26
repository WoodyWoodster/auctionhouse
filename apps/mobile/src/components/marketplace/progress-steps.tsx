import { View, type ViewStyle } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { ICON_SIZE, RADIUS, SPACE, type Theme } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { type ProgressStep, STEP_STATE, type StepState } from './purchase-progress'

const MARKER_SIZE = 32
const MARKER_BORDER = 2
const CONNECTOR_HEIGHT = 2
const HALO_WIDTH = 4

const STATE_PREFIX: Record<StepState, string> = {
  [STEP_STATE.done]: 'Done',
  [STEP_STATE.current]: 'Now',
  [STEP_STATE.upcoming]: 'Later',
}

function markerStyle(state: StepState, theme: Theme): ViewStyle {
  if (state === STEP_STATE.done) {
    return { borderColor: theme.primary, backgroundColor: theme.primary }
  }
  if (state === STEP_STATE.current) {
    return {
      borderColor: theme.primary,
      backgroundColor: theme.card,
      boxShadow: `0 0 0 ${HALO_WIDTH}px ${theme.primarySoft}`,
    }
  }
  return { borderColor: theme.borderStrong, backgroundColor: theme.card }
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
      style={{ flexDirection: 'row', paddingTop: HALO_WIDTH }}
    >
      {steps.map((step, index) => (
        <View key={step.label} style={{ flex: 1, gap: SPACE.sm, paddingRight: SPACE.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACE.xs }}>
            <View
              style={[
                {
                  width: MARKER_SIZE,
                  height: MARKER_SIZE,
                  borderRadius: RADIUS.pill,
                  borderWidth: MARKER_BORDER,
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
                  variant="small"
                  weight="bold"
                  tabular
                  allowFontScaling={false}
                  tone={step.state === STEP_STATE.current ? 'primary' : 'muted'}
                >
                  {index + 1}
                </AppText>
              )}
            </View>
            {index === steps.length - 1 ? null : (
              <View
                style={{
                  flex: 1,
                  height: CONNECTOR_HEIGHT,
                  borderRadius: RADIUS.pill,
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
            weight={step.state === STEP_STATE.current ? 'bold' : 'regular'}
          >
            {step.label}
          </AppText>
        </View>
      ))}
    </View>
  )
}
