import { type Href, Link } from 'expo-router'
import type { ReactNode } from 'react'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon, type IconName } from '@/components/ui/icon'
import { ListRow } from '@/components/ui/list-row'
import { APP_NAME } from '@/lib/brand'
import type { WebPath } from '@/lib/config'
import { openWebsite } from '@/lib/open-website'
import { HAIRLINE, LAYOUT, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

interface RowProps {
  label: string
  detail?: string | undefined
  icon: IconName
}

interface RowFrameProps extends RowProps {
  pressed: boolean
  trailingIcon?: IconName
}

function RowFrame({ label, detail, icon, pressed, trailingIcon }: RowFrameProps) {
  const theme = useTheme()
  return (
    <View
      style={{
        paddingHorizontal: LAYOUT.gutter,
        borderTopWidth: HAIRLINE,
        borderTopColor: theme.border,
        backgroundColor: pressed ? theme.surface : theme.background,
      }}
    >
      <ListRow
        label={label}
        leading={<Icon name={icon} color={theme.mutedForeground} />}
        {...(detail === undefined ? {} : { detail })}
        {...(trailingIcon === undefined ? {} : { trailingIcon })}
      />
    </View>
  )
}

export function NavRow({ href, ...row }: RowProps & { href: Href }) {
  return (
    <Link href={href} asChild>
      <Pressable accessibilityRole="link">
        {({ pressed }) => <RowFrame {...row} pressed={pressed} />}
      </Pressable>
    </Link>
  )
}

export function WebsiteRow({ path, ...row }: RowProps & { path: WebPath }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityHint={`Opens the ${APP_NAME} website in your browser`}
      onPress={() => void openWebsite(path)}
    >
      {({ pressed }) => <RowFrame {...row} pressed={pressed} trailingIcon="external" />}
    </Pressable>
  )
}

interface AccountSectionProps {
  title: string
  children: ReactNode
}

export function AccountSection({ title, children }: AccountSectionProps) {
  const theme = useTheme()
  return (
    <View>
      <AppText
        variant="titleSm"
        style={{ paddingHorizontal: LAYOUT.gutter, paddingBottom: SPACE.sm }}
      >
        {title}
      </AppText>
      <View style={{ borderBottomWidth: HAIRLINE, borderBottomColor: theme.border }}>
        {children}
      </View>
    </View>
  )
}
