import type { Vertical } from '@auctionhouse/api-client'
import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Separator } from '@/components/ui/separator'
import { SPACE } from '@/theme/tokens'
import { DepartmentRow } from './department-row'

export function DepartmentIndex({ verticals }: { verticals: readonly Vertical[] }) {
  if (verticals.length === 0) {
    return null
  }
  return (
    <View style={{ gap: SPACE.md }}>
      <AppText variant="titleMd">Browse departments</AppText>
      <View>
        <Separator />
        {verticals.map(({ id, name }) => (
          <Link
            key={id}
            href={{ pathname: '/browse/[verticalId]', params: { verticalId: id } }}
            asChild
          >
            <Pressable accessibilityRole="link" accessibilityLabel={name}>
              {({ pressed }) => (
                <DepartmentRow
                  option={{ id, name, count: null }}
                  pressed={pressed}
                />
              )}
            </Pressable>
          </Link>
        ))}
      </View>
    </View>
  )
}
