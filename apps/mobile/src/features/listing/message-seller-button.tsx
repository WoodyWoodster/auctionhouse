import { useRouter } from 'expo-router'
import { View } from 'react-native'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
import { useRequireSignIn } from '@/features/auth/use-require-sign-in'
import { useStartConversation } from '@/features/messages/messaging'
import { SPACE } from '@/theme/tokens'

export function MessageSellerButton({ listingId }: { listingId: string }) {
  const router = useRouter()
  const requireSignIn = useRequireSignIn()
  const message = useStartConversation((conversationId) =>
    router.push({ pathname: '/messages/[id]', params: { id: conversationId } }),
  )
  return (
    <View style={{ gap: SPACE.sm }}>
      <Button
        label="Message seller"
        busyLabel="Opening conversation"
        icon="message"
        variant={BUTTON_VARIANT.outline}
        busy={message.isRunning}
        onPress={() => requireSignIn(() => message.run(listingId))}
        style={{ alignSelf: 'flex-start' }}
      />
      <Notice message={message.error} />
    </View>
  )
}
