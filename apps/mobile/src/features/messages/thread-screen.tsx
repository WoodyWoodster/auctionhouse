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
import { Button, BUTTON_SIZE } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Notice } from '@/components/ui/notice'
import { useInputStyle } from '@/components/ui/use-input-style'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/ui/screen-state'
import { SignInPrompt } from '@/features/auth/sign-in-prompt'
import { AUTH_STATUS, useAuth } from '@/features/auth/use-auth'
import { useListing, useShop } from '@/features/listing/queries'
import { failureOf } from '@/lib/api/http'
import { HAIRLINE, MIN_TOUCH_TARGET, RADIUS, SPACE } from '@/theme/tokens'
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
        alignItems: isMine ? 'flex-end' : 'flex-start',
        maxWidth: BUBBLE_WIDTH,
        gap: SPACE.xs,
      }}
    >
      <AppText variant="caption" tone="muted" tabular>
        <AppText variant="caption" weight="semibold">
          {isMine ? 'You' : `From ${sender}`}
        </AppText>
        {'  '}
        {when}
      </AppText>
      <View
        style={[
          {
            paddingHorizontal: SPACE.lg,
            paddingVertical: SPACE.md - SPACE.xxs,
            borderRadius: RADIUS.xxl,
            borderCurve: 'continuous',
            backgroundColor: isMine ? theme.primarySoft : theme.secondary,
          },
          isMine
            ? { borderBottomRightRadius: RADIUS.sm }
            : { borderBottomLeftRadius: RADIUS.sm },
        ]}
      >
        <AppText selectable>{message.body}</AppText>
      </View>
      {message.held ? (
        <AppText variant="caption" tone="muted">
          Not delivered. Held for review because it may break the rules.
        </AppText>
      ) : null}
      {message.paymentWarning && !isMine ? (
        <AppText variant="caption" tone="muted">
          This may be asking you to pay outside Krimsy. Payments made anywhere
          else are not covered.
        </AppText>
      ) : null}
    </View>
  )
}

function Compose({ conversationId }: { conversationId: string }) {
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  const [body, setBody] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [fieldError, setFieldError] = useState<string | null>(null)
  const send = useSendMessage(conversationId, () => setBody(''))
  const inputStyle = useInputStyle({ isFocused })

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
        borderTopWidth: HAIRLINE,
        borderTopColor: theme.border,
        backgroundColor: theme.card,
        boxShadow: theme.shadowRaised,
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
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          multiline
          maxLength={MAX_MESSAGE_LENGTH}
          style={[inputStyle, { flex: 1, maxHeight: MAX_COMPOSE_HEIGHT }]}
        />
        <Button
          label="Send"
          busyLabel="Sending"
          icon="send"
          size={BUTTON_SIZE.lg}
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
        icon="message"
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
            flexDirection: 'row',
            alignItems: 'center',
            gap: SPACE.md,
            paddingHorizontal: SPACE.lg,
            paddingVertical: SPACE.sm,
            borderBottomWidth: HAIRLINE,
            borderBottomColor: theme.border,
            backgroundColor: theme.card,
          }}
        >
          <View style={{ flex: 1 }}>
            <AppText variant="caption" tone="muted">
              Conversation with {otherRole} about
            </AppText>
            <AppText
              variant="detail"
              weight="semibold"
              tone="primary"
              numberOfLines={1}
            >
              {listingTitle}
            </AppText>
          </View>
          <Icon name="chevron" color={theme.mutedForeground} />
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
            icon="message"
            title="No messages yet."
            message={`Write the first message to ${otherRole} below.`}
          />
        }
      />
      <Compose conversationId={conversationId} />
    </KeyboardAvoidingView>
  )
}
