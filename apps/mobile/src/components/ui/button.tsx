import { ActivityIndicator, Pressable, type ViewStyle } from 'react-native'
import { MIN_TOUCH_TARGET, RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AppText } from './app-text'

export const BUTTON_VARIANT = {
  primary: 'primary',
  outline: 'outline',
  destructive: 'destructive',
  plain: 'plain',
} as const
export type ButtonVariant = (typeof BUTTON_VARIANT)[keyof typeof BUTTON_VARIANT]

interface ButtonProps {
  label: string
  onPress: () => void
  variant?: ButtonVariant
  busy?: boolean
  busyLabel?: string
  disabled?: boolean
  accessibilityLabel?: string
  accessibilityHint?: string
  style?: ViewStyle
}

export function Button({
  label,
  onPress,
  variant = BUTTON_VARIANT.primary,
  busy = false,
  busyLabel,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  style,
}: ButtonProps) {
  const theme = useTheme()
  const isInactive = disabled || busy
  const isPrimary = variant === BUTTON_VARIANT.primary
  const isPlain = variant === BUTTON_VARIANT.plain
  const borderColor =
    variant === BUTTON_VARIANT.destructive ? theme.destructive : theme.input
  const tone = isPrimary
    ? 'onPrimary'
    : variant === BUTTON_VARIANT.destructive
      ? 'destructive'
      : isPlain
        ? 'primary'
        : 'default'

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isInactive, busy }}
      {...(accessibilityHint === undefined ? {} : { accessibilityHint })}
      disabled={isInactive}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: MIN_TOUCH_TARGET,
          paddingHorizontal: isPlain ? SPACE.xs : SPACE.lg,
          paddingVertical: SPACE.sm,
          borderRadius: RADIUS.md,
          borderCurve: 'continuous',
          flexDirection: 'row',
          gap: SPACE.sm,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: isPrimary ? theme.primary : 'transparent',
          borderWidth: isPrimary || isPlain ? 0 : 1,
          borderColor,
          opacity: isInactive ? 0.55 : pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator
          color={isPrimary ? theme.primaryForeground : theme.primary}
        />
      ) : null}
      <AppText
        variant="label"
        tone={tone}
        style={isPlain ? { textDecorationLine: 'underline' } : null}
      >
        {busy ? (busyLabel ?? label) : label}
      </AppText>
    </Pressable>
  )
}
