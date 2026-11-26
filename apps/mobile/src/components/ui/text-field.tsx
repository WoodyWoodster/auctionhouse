import { useState } from 'react'
import { TextInput, type TextInputProps, View } from 'react-native'
import { ICON_SIZE, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AppText } from './app-text'
import { Icon } from './icon'
import { useInputStyle } from './use-input-style'

const MULTILINE_MIN_HEIGHT = 96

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
  onFocus,
  onBlur,
  ...rest
}: TextFieldProps) {
  const theme = useTheme()
  const [isFocused, setIsFocused] = useState(false)
  const inputStyle = useInputStyle({ isFocused, hasError: error !== null })
  return (
    <View style={{ gap: SPACE.xs + SPACE.xxs }}>
      <AppText variant="ui" weight="medium">
        {label}
      </AppText>
      {hint === undefined ? null : (
        <AppText variant="small" tone="muted">
          {hint}
        </AppText>
      )}
      <TextInput
        accessibilityLabel={label}
        {...(error === null ? {} : { accessibilityHint: error })}
        placeholderTextColor={theme.subtle}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        {...rest}
        onFocus={(event) => {
          setIsFocused(true)
          onFocus?.(event)
        }}
        onBlur={(event) => {
          setIsFocused(false)
          onBlur?.(event)
        }}
        style={[
          inputStyle,
          multiline ? { minHeight: MULTILINE_MIN_HEIGHT } : null,
          style,
        ]}
      />
      {error === null ? null : (
        <View
          accessibilityRole="alert"
          style={{ flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.xs }}
        >
          <View style={{ paddingTop: SPACE.xxs }}>
            <Icon name="warning" size={ICON_SIZE.sm} color={theme.destructive} />
          </View>
          <AppText variant="small" tone="destructive" style={{ flex: 1 }}>
            {error}
          </AppText>
        </View>
      )}
    </View>
  )
}
