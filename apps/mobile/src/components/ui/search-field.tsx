import { useState } from 'react'
import { TextInput, type TextInputProps, View } from 'react-native'
import { ICON_SIZE, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { Icon } from './icon'
import { useInputStyle } from './use-input-style'

const ICON_INSET = SPACE.lg
const TEXT_INSET = ICON_INSET + ICON_SIZE.md + SPACE.sm

interface SearchFieldProps extends TextInputProps {
  label: string
}

export function SearchField({ label, style, ...rest }: SearchFieldProps) {
  const theme = useTheme()
  const [isFocused, setIsFocused] = useState(false)
  const inputStyle = useInputStyle({ isFocused })
  return (
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={theme.mutedForeground}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
        {...rest}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={[inputStyle, { paddingLeft: TEXT_INSET }, style]}
      />
      <View
        pointerEvents="none"
        style={{ position: 'absolute', left: ICON_INSET }}
      >
        <Icon name="search" color={theme.mutedForeground} />
      </View>
    </View>
  )
}
