import {
  CONVERSATION_ROLE,
  CONVERSATION_SIDE,
  type ConversationMessage,
  type ConversationSide,
  formatDateTime,
  OTHER_SIDE,
} from '@auctionhouse/api-client'
import { MAX_MESSAGE_LENGTH } from '@auctionhouse/domain'
import { Link } from 'expo-router'
import { Stack } from 'expo-router/stack'
import { useState } from 'react'
import {
  FlatList,
  KeyboardAvoidingView,
  Pressable,
  TextInput,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/ui/screen-state'
import { SignInPrompt } from '@/features/auth/sign-in-prompt'
import { AUTH_STATUS, useAuth } from '@/features/auth/use-auth'
import { useListing, useShop } from '@/features/listing/queries'
import { failureOf } from '@/lib/api/http'
import { FONT_SIZE, MIN_TOUCH_TARGET, RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import {
  useConversation,
  useConversations,
  useSendMessage,
  validateMessage,
} from './messaging'

const NOT_FOUND =
  'This conversation could not be found. Go back to your messages and open it again.'
const IOS = 'ios'
const MAX_COMPOSE_HEIGHT = 140
const BUBBLE_WIDTH = '85%'

interface MessageBubbleProps {
  message: ConversationMessage
  viewerSide: ConversationSide
}

function MessageBubble({ message, viewerSide }: MessageBubbleProps) {
  const theme = useTheme()
  const isMine = message.sentBy === viewerSide
  const sender = isMine ? 'You' : CONVERSATION_ROLE[message.sentBy]
  const when = formatDateTime(message.createdAt)
  return (
    <View
      accessible
      accessibilityLabel={`${sender}, ${when}: ${message.body}`}
      style={{
        alignSelf: isMine ? 'flex-end' : 'flex-start',
        maxWidth: BUBBLE_WIDTH,
        gap: 2,
      }}
    >
      <AppText variant="caption" tone="muted">
        {isMine ? 'You' : `From ${sender}`}, {when}
      </AppText>
      <View
        style={{
          padding: SPACE.md,
          borderRadius: RADIUS.lg,
          borderCurve: 'continuous',
          borderWidth: 1,
          borderColor: isMine ? theme.primary : theme.border,
          backgroundColor: isMine ? theme.primary : theme.card,
        }}
      >
        <AppText selectable tone={isMine ? 'onPrimary' : 'default'}>
          {message.body}
        </AppText>
      </View>
    </View>
  )
}

function Compose({ conversationId }: { conversationId: string }) {
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  const [body, setBody] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const send = useSendMessage(conversationId, () => setBody(''))

  function submit() {
    const problem = validateMessage(body)
    setFieldError(problem)
    if (problem === null) {
      send.run(body.trim())
    }
  }

  return (
    <View
      style={{
        gap: SPACE.sm,
        padding: SPACE.md,
        paddingBottom: SPACE.md + insets.bottom,
        borderTopWidth: 1,
        borderTopColor: theme.border,
        backgroundColor: theme.background,
      }}
    >
      <Notice message={fieldError ?? send.error} />
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: SPACE.sm }}>
        <TextInput
          accessibilityLabel="Your message"
          placeholder="Write a message"
          placeholderTextColor={theme.mutedForeground}
          value={body}
          onChangeText={setBody}
          multiline
          maxLength={MAX_MESSAGE_LENGTH}
          style={{
            flex: 1,
            minHeight: MIN_TOUCH_TARGET,
            maxHeight: MAX_COMPOSE_HEIGHT,
            paddingHorizontal: SPACE.md,
            paddingVertical: SPACE.sm,
            fontSize: FONT_SIZE.body,
            color: theme.foreground,
            backgroundColor: theme.card,
            borderWidth: 1,
            borderColor: theme.input,
            borderRadius: RADIUS.md,
            borderCurve: 'continuous',
          }}
        />
        <Button
          label="Send"
          busyLabel="Sending"
          busy={send.isRunning}
          onPress={submit}
        />
      </View>
    </View>
  )
}

export function ThreadScreen({ conversationId }: { conversationId: string }) {
  const theme = useTheme()
  const auth = useAuth()
  const conversation = useConversation(conversationId)
  const summary = useConversations().data?.find(
    (item) => item.id === conversationId,
  )
  const isUnlisted = conversation.data !== undefined && summary === undefined
  const listing = useListing(
    isUnlisted ? conversation.data.listingId : undefined,
  )
  const shop = useShop(isUnlisted ? conversation.data.sellerId : undefined)

  if (auth.status === AUTH_STATUS.signedOut) {
    return (
      <SignInPrompt
        title="Sign in to read this conversation"
        message="Messages are only visible to the buyer and the seller."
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
  const newestFirst = [...messages].reverse()
  const listingTitle = summary?.listingTitle ?? listing.data?.title ?? 'this listing'
  const otherPartyName =
    summary?.otherPartyName ??
    (side === CONVERSATION_SIDE.buyer ? shop.data?.displayName : undefined) ??
    'Conversation'

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      {...(process.env.EXPO_OS === IOS ? { behavior: 'padding' as const } : {})}
      keyboardVerticalOffset={MIN_TOUCH_TARGET * 2}
    >
      <Stack.Screen
        options={{ title: otherPartyName }}
      />
      <Link href={{ pathname: '/listing/[id]', params: { id: listingId } }} asChild>
        <Pressable
          accessibilityRole="link"
          style={{
            minHeight: MIN_TOUCH_TARGET,
            justifyContent: 'center',
            paddingHorizontal: SPACE.lg,
            borderBottomWidth: 1,
            borderBottomColor: theme.border,
          }}
        >
          <AppText variant="caption" tone="muted">
            Conversation with {otherRole} about
          </AppText>
          <AppText
            numberOfLines={1}
            tone="primary"
            style={{ textDecorationLine: 'underline' }}
          >
            {listingTitle}
          </AppText>
        </Pressable>
      </Link>
      <FlatList
        data={newestFirst}
        inverted={newestFirst.length > 0}
        keyExtractor={(message) => message.id}
        renderItem={({ item }) => <MessageBubble message={item} viewerSide={side} />}
        contentContainerStyle={{ padding: SPACE.lg, gap: SPACE.md, flexGrow: 1 }}
        keyboardDismissMode="interactive"
        ListEmptyComponent={
          <EmptyState
            title="No messages yet."
            message={`Write the first message to ${otherRole} below.`}
          />
        }
      />
      <Compose conversationId={conversationId} />
    </KeyboardAvoidingView>
  )
}
