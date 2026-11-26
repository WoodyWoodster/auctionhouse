import { Pressable, View } from 'react-native'
import { ICON_SIZE, MIN_TOUCH_TARGET, RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AppText } from './app-text'
import { Icon } from './icon'

export const CHOICE_MODE = { single: 'single', multiple: 'multiple' } as const
export type ChoiceMode = (typeof CHOICE_MODE)[keyof typeof CHOICE_MODE]

export interface Choice {
  value: string
  label: string
  detail?: string
}

interface ChoiceListProps {
  label: string
  mode: ChoiceMode
  choices: readonly Choice[]
  selected: readonly string[]
  onToggle: (value: string) => void
}

const MARK_SIZE = 24
const MARK_BORDER = 2
const RADIO_DOT_SIZE = 10

export function ChoiceList({
  label,
  mode,
  choices,
  selected,
  onToggle,
}: ChoiceListProps) {
  const theme = useTheme()
  const isSingle = mode === CHOICE_MODE.single
  return (
    <View
      accessibilityRole={isSingle ? 'radiogroup' : 'none'}
      accessibilityLabel={label}
      style={{ gap: SPACE.xs }}
    >
      <AppText variant="heading">{label}</AppText>
      {choices.map((choice) => {
        const isSelected = selected.includes(choice.value)
        return (
          <Pressable
            key={choice.value}
            accessibilityRole={isSingle ? 'radio' : 'checkbox'}
            accessibilityState={{ checked: isSelected }}
            accessibilityLabel={
              choice.detail === undefined
                ? choice.label
                : `${choice.label}, ${choice.detail}`
            }
            onPress={() => onToggle(choice.value)}
            style={{
              minHeight: MIN_TOUCH_TARGET,
              flexDirection: 'row',
              alignItems: 'center',
              gap: SPACE.md,
            }}
          >
            <View
              style={{
                width: MARK_SIZE,
                height: MARK_SIZE,
                borderRadius: isSingle ? RADIUS.pill : RADIUS.sm,
                borderWidth: MARK_BORDER,
                borderColor: isSelected ? theme.primary : theme.input,
                backgroundColor: isSelected ? theme.primary : theme.card,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isSelected && isSingle ? (
                <View
                  style={{
                    width: RADIO_DOT_SIZE,
                    height: RADIO_DOT_SIZE,
                    borderRadius: RADIUS.pill,
                    backgroundColor: theme.primaryForeground,
                  }}
                />
              ) : null}
              {isSelected && !isSingle ? (
                <Icon
                  name="check"
                  size={ICON_SIZE.sm}
                  color={theme.primaryForeground}
                />
              ) : null}
            </View>
            <AppText weight={isSelected ? 'semibold' : 'regular'} style={{ flex: 1 }}>
              {choice.label}
            </AppText>
            {choice.detail === undefined ? null : (
              <AppText variant="small" tone="muted" tabular>
                {choice.detail}
              </AppText>
            )}
          </Pressable>
        )
      })}
    </View>
  )
}
