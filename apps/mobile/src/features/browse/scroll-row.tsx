import type { ReactNode } from 'react'
import { ScrollView } from 'react-native'
import { LAYOUT, SPACE } from '@/theme/tokens'

interface ScrollRowProps {
  accessibilityLabel: string
  children: ReactNode
}

export function ScrollRow({ accessibilityLabel, children }: ScrollRowProps) {
  return (
    <ScrollView
      horizontal
      accessibilityLabel={accessibilityLabel}
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={{ marginHorizontal: -LAYOUT.gutter, flexGrow: 0 }}
      contentContainerStyle={{
        paddingHorizontal: LAYOUT.gutter,
        gap: SPACE.sm,
        alignItems: 'center',
      }}
    >
      {children}
    </ScrollView>
  )
}
