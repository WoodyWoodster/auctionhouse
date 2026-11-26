import { MAX_MESSAGE_LENGTH } from '@auctionhouse/domain'
import { useState } from 'react'
import { TextInput, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_SIZE } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Notice } from '@/components/ui/notice'
import { StickyBar } from '@/components/ui/sticky-bar'
import { useInputStyle } from '@/components/ui/use-input-style'
import { APP_NAME } from '@/lib/brand'
import { ICON_SIZE, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { useSendMessage, validateMessage } from './messaging'

const MAX_COMPOSE_HEIGHT = 140
const COUNT_SHOWN_WITHIN = 200
const SAFETY_NOTE = `Keep payment on ${APP_NAME}. Orders paid here are covered by ${APP_NAME} Protection.`

interface ComposeMessageProps {
  conversationId: string
  otherPartyName: string
}

export function ComposeMessage({ conversationId, otherPartyName }: ComposeMessageProps) {
  const theme = useTheme()
  const [body, setBody] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [fieldError, setFieldError] = useState<string | null>(null)
  const send = useSendMessage(conversationId, () => setBody(''))
  const inputStyle = useInputStyle({ isFocused, hasError: fieldError !== null })
  const remaining = MAX_MESSAGE_LENGTH - body.length
  const label = `Message ${otherPartyName}`

  function submit() {
    const problem = validateMessage(body)
    setFieldError(problem)
    if (problem === null) {
      send.run(body.trim())
    }
  }

  return (
    <StickyBar accessibilityLabel={label}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.xs }}>
        <Icon name="protection" size={ICON_SIZE.sm} color={theme.success} />
        <AppText variant="small" tone="muted" tabular style={{ flex: 1 }}>
          {SAFETY_NOTE}
          {remaining <= COUNT_SHOWN_WITHIN ? ` ${remaining} characters left.` : null}
        </AppText>
      </View>
      <Notice message={fieldError ?? send.error} />
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: SPACE.sm }}>
        <TextInput
          accessibilityLabel={label}
          placeholder={label}
          placeholderTextColor={theme.subtle}
          value={body}
          onChangeText={setBody}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          multiline
          maxLength={MAX_MESSAGE_LENGTH}
          style={[inputStyle, { flex: 1, maxHeight: MAX_COMPOSE_HEIGHT }]}
        />
        <Button
          label="Send"
          busyLabel="Sending"
          size={BUTTON_SIZE.lg}
          busy={send.isRunning}
          onPress={submit}
        />
      </View>
    </StickyBar>
  )
}
