import type { ConversationSide } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { APP_NAME } from '@/lib/brand'
import { HAIRLINE, ICON_SIZE, RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { formatFullTime, formatMessageDay, formatMessageTime } from './message-time'
import type { ThreadRow } from './thread-rows'

const BUBBLE_WIDTH = '85%'
const OWN_SENDER = 'You'

interface SystemNoteCopy {
  lead: string
  detail: string
}

const HELD_NOTE: SystemNoteCopy = {
  lead: 'Not delivered.',
  detail:
    'Automatic screening held this message for review because it may break the rules. If staff clear it, it will be delivered.',
}

const PAYMENT_NOTE: SystemNoteCopy = {
  lead: `Pay only through ${APP_NAME}.`,
  detail:
    'This message may be asking you to pay another way. Payments made anywhere else are not covered if something goes wrong.',
}

function DaySeparator({ label }: { label: string }) {
  const theme = useTheme()
  const rule = { flex: 1, height: HAIRLINE, backgroundColor: theme.border }
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACE.md,
        paddingBottom: SPACE.lg,
      }}
    >
      <View style={rule} />
      <AppText variant="caption" tone="muted" tabular>
        {label}
      </AppText>
      <View style={rule} />
    </View>
  )
}

function SystemNote({ note }: { note: SystemNoteCopy }) {
  const theme = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.xs }}>
      <Icon name="warning" size={ICON_SIZE.sm} color={theme.warning} />
      <AppText variant="small" tone="muted" style={{ flexShrink: 1 }}>
        <AppText variant="small" weight="medium">
          {note.lead}
        </AppText>{' '}
        {note.detail}
      </AppText>
    </View>
  )
}

interface MessageItemProps {
  row: ThreadRow
  viewerSide: ConversationSide
  otherPartyName: string
}

export function MessageItem({ row, viewerSide, otherPartyName }: MessageItemProps) {
  const theme = useTheme()
  const { message, startsDay, startsGroup } = row
  const isMine = message.sentBy === viewerSide
  const notes = [
    ...(message.held ? [HELD_NOTE] : []),
    ...(message.paymentWarning && !isMine ? [PAYMENT_NOTE] : []),
  ]
  const spoken = [
    `${isMine ? OWN_SENDER : otherPartyName}, ${formatFullTime(message.createdAt)}: ${message.body}`,
    ...notes.map((note) => `${note.lead} ${note.detail}`),
  ].join('. ')

  return (
    <View style={{ paddingTop: startsGroup ? SPACE.lg : SPACE.xs }}>
      {startsDay ? <DaySeparator label={formatMessageDay(message.createdAt)} /> : null}
      <View
        accessible
        accessibilityLabel={spoken}
        style={{
          alignSelf: isMine ? 'flex-end' : 'flex-start',
          alignItems: isMine ? 'flex-end' : 'flex-start',
          maxWidth: BUBBLE_WIDTH,
          gap: SPACE.xs,
        }}
      >
        {startsGroup ? (
          <AppText variant="small" tone="muted" tabular>
            {formatMessageTime(message.createdAt)}
          </AppText>
        ) : null}
        <View
          style={[
            {
              paddingHorizontal: SPACE.md,
              paddingVertical: SPACE.sm,
              borderRadius: RADIUS.lg,
              borderCurve: 'continuous',
              borderWidth: HAIRLINE,
            },
            isMine
              ? { borderColor: theme.secondary, backgroundColor: theme.secondary }
              : { borderColor: theme.border, backgroundColor: theme.background },
          ]}
        >
          <AppText selectable tone={message.held ? 'muted' : 'default'}>
            {message.body}
          </AppText>
        </View>
        {notes.map((note) => (
          <SystemNote key={note.lead} note={note} />
        ))}
      </View>
    </View>
  )
}
