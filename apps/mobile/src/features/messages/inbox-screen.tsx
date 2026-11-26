import { useRouter } from 'expo-router'
import { FlatList, RefreshControl, View } from 'react-native'
import { Button } from '@/components/ui/button'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/ui/screen-state'
import { AUTH_INTENT, SIGN_IN_COPY } from '@/features/auth/auth-intent'
import { SignInPrompt } from '@/features/auth/sign-in-prompt'
import { AUTH_STATUS, useAuth } from '@/features/auth/use-auth'
import { failureOf } from '@/lib/api/http'
import { AVATAR_SIZE, HAIRLINE, LAYOUT, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { ConversationRow } from './conversation-row'
import { useConversations } from './messaging'

const SEPARATOR_INSET = LAYOUT.gutter + AVATAR_SIZE.md + SPACE.md
const SIGN_IN = SIGN_IN_COPY[AUTH_INTENT.messages]

function RowSeparator() {
  const theme = useTheme()
  return (
    <View
      style={{
        height: HAIRLINE,
        marginLeft: SEPARATOR_INSET,
        backgroundColor: theme.border,
      }}
    />
  )
}

export function InboxScreen() {
  const theme = useTheme()
  const router = useRouter()
  const auth = useAuth()
  const conversations = useConversations()

  if (auth.status === AUTH_STATUS.signedOut) {
    return (
      <SignInPrompt
        icon="message"
        title={SIGN_IN.title}
        message={SIGN_IN.reason}
        intent={AUTH_INTENT.messages}
      />
    )
  }
  if (auth.status === AUTH_STATUS.loading || conversations.isPending) {
    return <LoadingState label="Loading your messages" />
  }
  if (conversations.isError) {
    return (
      <ErrorState
        failure={failureOf(conversations.error)}
        onRetry={() => void conversations.refetch()}
      />
    )
  }
  return (
    <FlatList
      data={conversations.data}
      keyExtractor={(conversation) => conversation.id}
      renderItem={({ item }) => <ConversationRow conversation={item} />}
      ItemSeparatorComponent={RowSeparator}
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{ flexGrow: 1 }}
      refreshControl={
        <RefreshControl
          refreshing={conversations.isRefetching}
          onRefresh={() => void conversations.refetch()}
          tintColor={theme.mutedForeground}
        />
      }
      ListEmptyComponent={
        <EmptyState
          icon="message"
          title="No messages yet"
          message="To ask a seller a question, open a listing and choose Message seller. Replies arrive here."
          action={
            <Button label="Browse listings" onPress={() => router.navigate('/')} />
          }
        />
      }
    />
  )
}
