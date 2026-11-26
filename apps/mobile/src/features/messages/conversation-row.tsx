import {
  CONVERSATION_ROLE,
  type ConversationSummary,
  OTHER_SIDE,
} from '@auctionhouse/api-client'
import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { InitialAvatar } from '@/components/ui/initial-avatar'
import { LAYOUT, RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { formatFullTime, formatInboxTime } from './message-time'

const NO_MESSAGES = 'No messages yet'
const UNREAD_DOT_SIZE = SPACE.sm

export function ConversationRow({ conversation }: { conversation: ConversationSummary }) {
  const theme = useTheme()
  const { unread } = conversation
  const role = CONVERSATION_ROLE[OTHER_SIDE[conversation.side]]
  const preview = conversation.lastMessage ?? NO_MESSAGES
  return (
    <Link
      href={{ pathname: '/messages/[id]', params: { id: conversation.id } }}
      asChild
    >
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${unread ? 'Unread. ' : ''}${conversation.otherPartyName}, ${role}, about ${conversation.listingTitle}. ${preview}. ${formatFullTime(conversation.lastMessageAt)}`}
      >
        {({ pressed }) => (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'flex-start',
              gap: SPACE.md,
              paddingHorizontal: LAYOUT.gutter,
              paddingVertical: SPACE.md,
              backgroundColor: pressed ? theme.surface : theme.background,
            }}
          >
            <InitialAvatar name={conversation.otherPartyName} />
            <View style={{ flex: 1, gap: SPACE.xxs }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  gap: SPACE.md,
                }}
              >
                <AppText
                  variant="ui"
                  weight={unread ? 'semibold' : 'medium'}
                  numberOfLines={1}
                  style={{ flex: 1 }}
                >
                  {conversation.otherPartyName}
                </AppText>
                <AppText variant="small" tone="muted" tabular>
                  {formatInboxTime(conversation.lastMessageAt)}
                </AppText>
              </View>
              <AppText variant="small" tone="muted" numberOfLines={1}>
                {conversation.listingTitle}
              </AppText>
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: SPACE.sm }}
              >
                <AppText
                  variant="ui"
                  tone={unread ? 'default' : 'muted'}
                  weight={unread ? 'medium' : 'regular'}
                  numberOfLines={1}
                  style={{ flex: 1 }}
                >
                  {preview}
                </AppText>
                {unread ? (
                  <View
                    style={{
                      width: UNREAD_DOT_SIZE,
                      height: UNREAD_DOT_SIZE,
                      borderRadius: RADIUS.full,
                      backgroundColor: theme.primary,
                    }}
                  />
                ) : null}
              </View>
            </View>
          </View>
        )}
      </Pressable>
    </Link>
  )
}
