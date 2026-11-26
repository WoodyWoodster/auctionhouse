import { ActivityIndicator, Pressable, type ViewStyle } from 'react-native'
import {
  CONTROL_HEIGHT,
  DISABLED_OPACITY,
  HAIRLINE,
  PRESSED_OPACITY,
  RADIUS,
  SPACE,
  type Theme,
} from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AppText, type TextTone } from './app-text'
import { Icon, type IconName } from './icon'

export const BUTTON_VARIANT = {
  primary: 'primary',
  secondary: 'secondary',
  outline: 'outline',
  destructive: 'destructive',
  plain: 'plain',
} as const
export type ButtonVariant = (typeof BUTTON_VARIANT)[keyof typeof BUTTON_VARIANT]

export const BUTTON_SIZE = { md: 'md', lg: 'lg' } as const
export type ButtonSize = keyof typeof BUTTON_SIZE

interface Appearance {
  background: (theme: Theme, pressed: boolean) => string
  border: (theme: Theme) => string | null
  tone: TextTone
  ink: keyof Theme
  isRaised: boolean
}

const TRANSPARENT = 'transparent'

const APPEARANCE: Record<ButtonVariant, Appearance> = {
  primary: {
    background: (theme, pressed) => (pressed ? theme.primaryPressed : theme.primary),
    border: () => null,
    tone: 'onPrimary',
    ink: 'primaryForeground',
    isRaised: true,
  },
  secondary: {
    background: (theme, pressed) => (pressed ? theme.border : theme.secondary),
    border: () => null,
    tone: 'default',
    ink: 'foreground',
    isRaised: false,
  },
  outline: {
    background: (theme, pressed) => (pressed ? theme.muted : theme.card),
    border: (theme) => theme.borderStrong,
    tone: 'default',
    ink: 'foreground',
    isRaised: true,
  },
  destructive: {
    background: (theme, pressed) => (pressed ? theme.muted : theme.card),
    border: (theme) => theme.destructive,
    tone: 'destructive',
    ink: 'destructive',
    isRaised: false,
  },
  plain: {
    background: () => TRANSPARENT,
    border: () => null,
    tone: 'primary',
    ink: 'primary',
    isRaised: false,
  },
}

interface ButtonProps {
  label: string
  onPress: () => void
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: IconName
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
  size = BUTTON_SIZE.md,
  icon,
  busy = false,
  busyLabel,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  style,
}: ButtonProps) {
  const theme = useTheme()
  const isInactive = disabled || busy
  const isPlain = variant === BUTTON_VARIANT.plain
  const appearance = APPEARANCE[variant]
  const borderColor = appearance.border(theme)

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
          minHeight: CONTROL_HEIGHT[size],
          paddingHorizontal: isPlain ? SPACE.xs : SPACE.lg + SPACE.xs,
          paddingVertical: SPACE.sm,
          borderRadius: RADIUS.lg,
          borderCurve: 'continuous',
          flexDirection: 'row',
          gap: SPACE.sm,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: appearance.background(theme, pressed),
          borderWidth: borderColor === null ? 0 : HAIRLINE,
          borderColor: borderColor ?? TRANSPARENT,
          opacity: isInactive ? DISABLED_OPACITY : isPlain && pressed ? PRESSED_OPACITY : 1,
        },
        appearance.isRaised && !isInactive ? { boxShadow: theme.shadowControl } : null,
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={theme[appearance.ink]} />
      ) : icon === undefined ? null : (
        <Icon name={icon} color={theme[appearance.ink]} />
      )}
      <AppText
        variant="label"
        tone={appearance.tone}
        weight={variant === BUTTON_VARIANT.primary ? 'bold' : 'semibold'}
        centered
        style={{ flexShrink: 1 }}
      >
        {busy ? (busyLabel ?? label) : label}
      </AppText>
    </Pressable>
  )
}
