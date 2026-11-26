import { useState } from 'react'
import { TextInput, type TextInputProps, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { useInputStyle } from '@/components/ui/use-input-style'
import { ICON_SIZE, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const TOGGLE_SPACE = 72

type PasswordInputProps = Pick<
  TextInputProps,
  'value' | 'onChangeText' | 'onSubmitEditing' | 'autoComplete' | 'textContentType'
>

interface PasswordFieldProps extends PasswordInputProps {
  label: string
  error: string | null
  hint?: string
}

export function PasswordField({ label, error, hint, ...input }: PasswordFieldProps) {
  const theme = useTheme()
  const [isFocused, setIsFocused] = useState(false)
  const [isRevealed, setIsRevealed] = useState(false)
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
      <View style={{ justifyContent: 'center' }}>
        <TextInput
          accessibilityLabel={label}
          {...(error === null ? {} : { accessibilityHint: error })}
          secureTextEntry={!isRevealed}
          autoCapitalize="none"
          autoCorrect={false}
          {...input}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={[inputStyle, { paddingRight: TOGGLE_SPACE }]}
        />
        <View style={{ position: 'absolute', right: SPACE.xs }}>
          <Button
            label={isRevealed ? 'Hide' : 'Show'}
            accessibilityLabel={isRevealed ? 'Hide password' : 'Show password'}
            variant={BUTTON_VARIANT.quiet}
            onPress={() => setIsRevealed((current) => !current)}
          />
        </View>
      </View>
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
