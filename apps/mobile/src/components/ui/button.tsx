import { ActivityIndicator, Pressable, type ViewStyle } from 'react-native'
import {
  CONTROL_HEIGHT,
  DISABLED_OPACITY,
  HAIRLINE,
  ICON_SIZE,
  MIN_TOUCH_TARGET,
  RADIUS,
  SPACE,
  type Theme,
} from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AppText, type TextTone, type TextVariant } from './app-text'
import { Icon, type IconName } from './icon'

export const BUTTON_VARIANT = {
  primary: 'primary',
  brand: 'brand',
  secondary: 'secondary',
  outline: 'outline',
  quiet: 'quiet',
  dangerOutline: 'dangerOutline',
} as const
export type ButtonVariant = (typeof BUTTON_VARIANT)[keyof typeof BUTTON_VARIANT]

export const BUTTON_SIZE = { md: 'md', lg: 'lg' } as const
export type ButtonSize = keyof typeof BUTTON_SIZE

interface Appearance {
  background: (theme: Theme, pressed: boolean) => string
  border: (theme: Theme, pressed: boolean) => string | null
  tone: TextTone
  ink: keyof Theme
}

const TRANSPARENT = 'transparent'

const APPEARANCE: Record<ButtonVariant, Appearance> = {
  primary: {
    background: (theme, pressed) => (pressed ? theme.primaryPressed : theme.primary),
    border: () => null,
    tone: 'onPrimary',
    ink: 'primaryForeground',
  },
  brand: {
    background: (theme, pressed) => (pressed ? theme.brandPressed : theme.brand),
    border: () => null,
    tone: 'onBrand',
    ink: 'brandForeground',
  },
  secondary: {
    background: (theme, pressed) => (pressed ? theme.border : theme.secondary),
    border: () => null,
    tone: 'default',
    ink: 'foreground',
  },
  outline: {
    background: (theme, pressed) => (pressed ? theme.surface : theme.background),
    border: (theme) => theme.controlBorder,
    tone: 'default',
    ink: 'foreground',
  },
  quiet: {
    background: (theme, pressed) => (pressed ? theme.surface : TRANSPARENT),
    border: () => null,
    tone: 'default',
    ink: 'foreground',
  },
  dangerOutline: {
    background: (theme, pressed) => (pressed ? theme.surface : theme.background),
    border: (theme, pressed) => (pressed ? theme.destructive : theme.controlBorder),
    tone: 'destructive',
    ink: 'destructive',
  },
}

interface SizeSpec {
  paddingHorizontal: number
  label: TextVariant
  iconSize: number
  hitSlop: number
}

const SIZE: Record<ButtonSize, SizeSpec> = {
  md: {
    paddingHorizontal: SPACE.lg,
    label: 'ui',
    iconSize: ICON_SIZE.sm,
    hitSlop: (MIN_TOUCH_TARGET - CONTROL_HEIGHT.md) / 2,
  },
  lg: {
    paddingHorizontal: SPACE.xl,
    label: 'body',
    iconSize: ICON_SIZE.md,
    hitSlop: 0,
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
  const isQuiet = variant === BUTTON_VARIANT.quiet
  const appearance = APPEARANCE[variant]
  const spec = SIZE[size]

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isInactive, busy }}
      {...(accessibilityHint === undefined ? {} : { accessibilityHint })}
      disabled={isInactive}
      hitSlop={{ top: spec.hitSlop, bottom: spec.hitSlop }}
      onPress={onPress}
      style={({ pressed }) => {
        const borderColor = appearance.border(theme, pressed)
        return [
          {
            minHeight: CONTROL_HEIGHT[size],
            paddingHorizontal: isQuiet ? SPACE.sm : spec.paddingHorizontal,
            paddingVertical: SPACE.sm,
            borderRadius: RADIUS.md,
            borderCurve: 'continuous',
            flexDirection: 'row',
            gap: SPACE.sm,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: appearance.background(theme, pressed),
            borderWidth: HAIRLINE,
            borderColor: borderColor ?? TRANSPARENT,
            opacity: isInactive ? DISABLED_OPACITY : 1,
          },
          style,
        ]
      }}
    >
      {busy ? (
        <ActivityIndicator size="small" color={theme[appearance.ink]} />
      ) : icon === undefined ? null : (
        <Icon name={icon} size={spec.iconSize} color={theme[appearance.ink]} />
      )}
      <AppText
        variant={spec.label}
        tone={appearance.tone}
        weight={size === BUTTON_SIZE.lg ? 'semibold' : 'medium'}
        centered
        style={{ flexShrink: 1 }}
      >
        {busy ? (busyLabel ?? label) : label}
      </AppText>
    </Pressable>
  )
}
