import { useLocalSearchParams } from 'expo-router'
import { ThreadScreen } from '@/features/messages/thread-screen'

export default function ConversationRoute() {
  const { id } = useLocalSearchParams<{ id: string }>()
  return <ThreadScreen conversationId={id} />
}
