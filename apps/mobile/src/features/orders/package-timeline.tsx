import { View } from 'react-native'
import {
  STEP_STATE,
  type StepState,
} from '@/components/marketplace/purchase-progress'
import { AppText, type TextTone } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import {
  type FontWeightName,
  HAIRLINE,
  ICON_SIZE,
  RADIUS,
  SPACE,
} from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import type { TimelineStep } from './timeline-steps'

const MARKER_SIZE = ICON_SIZE.md
const CHECK_SIZE = 12

const STATE_PREFIX: Record<StepState, string> = {
  [STEP_STATE.done]: 'Done',
  [STEP_STATE.current]: 'Now',
  [STEP_STATE.upcoming]: 'Later',
}

const LABEL_TONE: Record<StepState, TextTone> = {
  [STEP_STATE.done]: 'default',
  [STEP_STATE.current]: 'default',
  [STEP_STATE.upcoming]: 'muted',
}

const LABEL_WEIGHT: Record<StepState, FontWeightName> = {
  [STEP_STATE.done]: 'regular',
  [STEP_STATE.current]: 'semibold',
  [STEP_STATE.upcoming]: 'regular',
}

function isReached(step: TimelineStep | undefined): boolean {
  return step !== undefined && step.state !== STEP_STATE.upcoming
}

function describeStep(step: TimelineStep): string {
  const when = step.date === null ? '' : `, ${step.date}`
  return `${STATE_PREFIX[step.state]}: ${step.label}${when}`
}

export function PackageTimeline({ steps }: { steps: readonly TimelineStep[] }) {
  const theme = useTheme()
  return (
    <View
      accessible
      accessibilityLabel={`Progress of this package. ${steps.map(describeStep).join('. ')}`}
    >
      {steps.map((step, index) => {
        const next = steps[index + 1]
        const isLast = next === undefined
        const reached = isReached(step)
        return (
          <View key={step.label} style={{ flexDirection: 'row', gap: SPACE.md }}>
            <View style={{ alignItems: 'center' }}>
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
                  reached
                    ? { borderColor: theme.primary, backgroundColor: theme.primary }
                    : { borderColor: theme.borderStrong },
                ]}
              >
                {reached ? (
                  <Icon
                    name="check"
                    size={CHECK_SIZE}
                    color={theme.primaryForeground}
                  />
                ) : null}
              </View>
              {isLast ? null : (
                <View
                  style={{
                    flex: 1,
                    width: HAIRLINE,
                    backgroundColor: isReached(next)
                      ? theme.primary
                      : theme.borderStrong,
                  }}
                />
              )}
            </View>
            <View
              style={{
                flex: 1,
                flexDirection: 'row',
                flexWrap: 'wrap',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                columnGap: SPACE.md,
                paddingBottom: isLast ? 0 : SPACE.lg,
              }}
            >
              <AppText
                variant="ui"
                tone={LABEL_TONE[step.state]}
                weight={LABEL_WEIGHT[step.state]}
              >
                {step.label}
              </AppText>
              {step.date === null ? null : (
                <AppText variant="small" tone="muted" tabular>
                  {step.date}
                </AppText>
              )}
            </View>
          </View>
        )
      })}
    </View>
  )
}
