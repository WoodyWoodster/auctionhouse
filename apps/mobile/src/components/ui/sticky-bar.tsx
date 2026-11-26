import type { ReactNode } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { HAIRLINE, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const BOTTOM_EDGE = ['bottom'] as const

interface StickyBarProps {
  accessibilityLabel: string
  children: ReactNode
}

export function StickyBar({ accessibilityLabel, children }: StickyBarProps) {
  const theme = useTheme()
  return (
    <SafeAreaView
      edges={BOTTOM_EDGE}
      accessibilityLabel={accessibilityLabel}
      style={{
        gap: SPACE.sm,
        paddingHorizontal: SPACE.lg,
        paddingTop: SPACE.md,
        paddingBottom: SPACE.md,
        borderTopWidth: HAIRLINE,
        borderTopColor: theme.border,
        backgroundColor: theme.card,
        boxShadow: theme.shadowRaised,
      }}
    >
      {children}
    </SafeAreaView>
  )
}
