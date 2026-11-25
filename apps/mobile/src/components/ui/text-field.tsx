import { TextInput, type TextInputProps, View } from 'react-native'
import { FONT_SIZE, MIN_TOUCH_TARGET, RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AppText } from './app-text'

const MULTILINE_MIN_HEIGHT = 110

interface TextFieldProps extends TextInputProps {
  label: string
  error?: string | null
  hint?: string
}

export function TextField({
  label,
  error = null,
  hint,
  multiline = false,
  style,
  ...rest
}: TextFieldProps) {
  const theme = useTheme()
  return (
    <View style={{ gap: SPACE.xs }}>
      <AppText variant="label">{label}</AppText>
      {hint === undefined ? null : (
        <AppText variant="caption" tone="muted">
          {hint}
        </AppText>
      )}
      <TextInput
        accessibilityLabel={label}
        {...(error === null ? {} : { accessibilityHint: error })}
        placeholderTextColor={theme.mutedForeground}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        {...rest}
        style={[
          {
            minHeight: multiline ? MULTILINE_MIN_HEIGHT : MIN_TOUCH_TARGET,
            paddingHorizontal: SPACE.md,
            paddingVertical: SPACE.sm,
            fontSize: FONT_SIZE.body,
            color: theme.foreground,
            backgroundColor: theme.card,
            borderWidth: 1,
            borderColor: error === null ? theme.input : theme.destructive,
            borderRadius: RADIUS.md,
            borderCurve: 'continuous',
          },
          style,
        ]}
      />
      {error === null ? null : (
        <AppText variant="caption" tone="destructive" accessibilityRole="alert">
          {error}
        </AppText>
      )}
    </View>
  )
}
