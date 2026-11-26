import {
  CONVERSATION_ROLE,
  type ConversationSummary,
  formatDateTime,
  OTHER_SIDE,
} from '@auctionhouse/api-client'
import { Link } from 'expo-router'
import { FlatList, Pressable, RefreshControl, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Card } from '@/components/ui/card'
import { InitialAvatar } from '@/components/ui/initial-avatar'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/ui/screen-state'
import { StatusBadge } from '@/components/ui/status-badge'
import { SignInPrompt } from '@/features/auth/sign-in-prompt'
import { AUTH_STATUS, useAuth } from '@/features/auth/use-auth'
import { failureOf } from '@/lib/api/http'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { useConversations } from './messaging'

const PREVIEW_LINES = 2

function ConversationRow({ conversation }: { conversation: ConversationSummary }) {
  const theme = useTheme()
  const role = CONVERSATION_ROLE[OTHER_SIDE[conversation.side]]
  const when = formatDateTime(conversation.lastMessageAt)
  return (
    <Link
      href={{ pathname: '/messages/[id]', params: { id: conversation.id } }}
      asChild
    >
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${conversation.unread ? 'Unread. ' : ''}${conversation.otherPartyName}, ${role}, about ${conversation.listingTitle}. ${conversation.lastMessage ?? 'No messages yet'}. ${when}`}
      >
        <Card
          style={[
            { flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.md },
            conversation.unread ? { borderColor: theme.borderStrong } : null,
          ]}
        >
          <InitialAvatar name={conversation.otherPartyName} />
          <View style={{ flex: 1, gap: SPACE.xs }}>
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                columnGap: SPACE.sm,
                rowGap: SPACE.xs,
              }}
            >
              <AppText variant="heading" accessibilityRole="text" style={{ flexShrink: 1 }}>
                {conversation.otherPartyName}
              </AppText>
              {conversation.unread ? <StatusBadge label="Unread" highlighted /> : null}
            </View>
            <AppText variant="small" tone="muted" numberOfLines={1}>
              With {role}, about {conversation.listingTitle}
            </AppText>
            <AppText
              variant="detail"
              weight={conversation.unread ? 'bold' : 'regular'}
              numberOfLines={PREVIEW_LINES}
            >
              {conversation.lastMessage ?? 'No messages yet.'}
            </AppText>
            <AppText variant="caption" tone="muted" tabular>
              {when}
            </AppText>
          </View>
        </Card>
      </Pressable>
    </Link>
  )
}

export function InboxScreen() {
  const theme = useTheme()
  const auth = useAuth()
  const conversations = useConversations()

  if (auth.status === AUTH_STATUS.signedOut) {
    return (
      <SignInPrompt
        icon="message"
        title="Sign in to see your messages"
        message="Ask sellers questions before you buy, and answer buyers if you sell."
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
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{ padding: SPACE.lg, gap: SPACE.md, flexGrow: 1 }}
      refreshControl={
        <RefreshControl
          refreshing={conversations.isRefetching}
          onRefresh={() => void conversations.refetch()}
          tintColor={theme.primary}
        />
      }
      ListEmptyComponent={
        <EmptyState
          icon="message"
          title="No messages yet."
          message="Open a listing and choose Message the seller to start a conversation."
        />
      }
    />
  )
}
