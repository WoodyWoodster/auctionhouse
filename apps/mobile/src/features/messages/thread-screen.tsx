import {
  CONVERSATION_ROLE,
  CONVERSATION_SIDE,
  OTHER_SIDE,
} from '@auctionhouse/api-client'
import { Stack } from 'expo-router/stack'
import { FlatList, KeyboardAvoidingView } from 'react-native'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/ui/screen-state'
import { AUTH_INTENT } from '@/features/auth/auth-intent'
import { SignInPrompt } from '@/features/auth/sign-in-prompt'
import { AUTH_STATUS, useAuth } from '@/features/auth/use-auth'
import { useListing, useShop } from '@/features/listing/queries'
import { failureOf } from '@/lib/api/http'
import { LAYOUT, MIN_TOUCH_TARGET, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { ComposeMessage } from './compose-message'
import { MessageItem } from './message-item'
import { useConversation, useConversations } from './messaging'
import { ThreadListingBar } from './thread-listing-bar'
import { threadRows } from './thread-rows'

const NOT_FOUND =
  'This conversation could not be found. Go back to your messages and open it again.'
const IOS = 'ios'

export function ThreadScreen({ conversationId }: { conversationId: string }) {
  const theme = useTheme()
  const auth = useAuth()
  const conversation = useConversation(conversationId)
  const summary = useConversations().data?.find(
    (item) => item.id === conversationId,
  )
  const isUnlisted = conversation.data !== undefined && summary === undefined
  const listing = useListing(conversation.data?.listingId)
  const shop = useShop(isUnlisted ? conversation.data.sellerId : undefined)

  if (auth.status === AUTH_STATUS.signedOut) {
    return (
      <SignInPrompt
        icon="message"
        title="Sign in to read this conversation"
        message="Messages are only visible to the buyer and the seller."
        intent={AUTH_INTENT.messages}
      />
    )
  }
  if (auth.status === AUTH_STATUS.loading || conversation.isPending) {
    return <LoadingState label="Loading conversation" />
  }
  if (conversation.isError) {
    return (
      <ErrorState
        failure={failureOf(conversation.error)}
        onRetry={() => void conversation.refetch()}
        notFoundMessage={NOT_FOUND}
      />
    )
  }

  const { side, messages, listingId } = conversation.data
  const otherRole = CONVERSATION_ROLE[OTHER_SIDE[side]]
  const newestFirst = threadRows(messages).reverse()
  const otherPartyName =
    summary?.otherPartyName ??
    (side === CONVERSATION_SIDE.buyer ? shop.data?.displayName : undefined)

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      {...(process.env.EXPO_OS === IOS ? { behavior: 'padding' as const } : {})}
      keyboardVerticalOffset={MIN_TOUCH_TARGET * 2}
    >
      <Stack.Screen options={{ title: otherPartyName ?? 'Conversation' }} />
      <ThreadListingBar
        listingId={listingId}
        title={summary?.listingTitle}
        listing={listing.data}
      />
      <FlatList
        data={newestFirst}
        inverted={newestFirst.length > 0}
        keyExtractor={(row) => row.message.id}
        renderItem={({ item }) => (
          <MessageItem
            row={item}
            viewerSide={side}
            otherPartyName={otherPartyName ?? otherRole}
          />
        )}
        contentContainerStyle={{
          paddingHorizontal: LAYOUT.gutter,
          paddingVertical: SPACE.lg,
          flexGrow: 1,
        }}
        keyboardDismissMode="interactive"
        ListEmptyComponent={
          <EmptyState
            icon="message"
            title="No messages yet"
            message={`Write the first message to ${otherPartyName ?? otherRole} below.`}
          />
        }
      />
      <ComposeMessage
        conversationId={conversationId}
        otherPartyName={otherPartyName ?? otherRole}
      />
    </KeyboardAvoidingView>
  )
}
