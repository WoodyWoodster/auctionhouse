import { Pressable, View } from 'react-native'
import { MIN_TOUCH_TARGET, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AppText } from './app-text'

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

const MARK_SIZE = 22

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
      <AppText variant="label">{label}</AppText>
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
                borderRadius: isSingle ? MARK_SIZE / 2 : 5,
                borderWidth: 2,
                borderColor: isSelected ? theme.primary : theme.input,
                backgroundColor: isSelected ? theme.primary : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isSelected ? (
                <View
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: isSingle ? 4 : 2,
                    backgroundColor: theme.primaryForeground,
                  }}
                />
              ) : null}
            </View>
            <AppText style={{ flex: 1 }}>{choice.label}</AppText>
            {choice.detail === undefined ? null : (
              <AppText tone="muted" tabular>
                {choice.detail}
              </AppText>
            )}
          </Pressable>
        )
      })}
    </View>
  )
}
