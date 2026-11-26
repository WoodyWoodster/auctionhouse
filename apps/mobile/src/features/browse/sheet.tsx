import type { ReactNode } from 'react'
import { Modal, ScrollView, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { HAIRLINE, LAYOUT, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

interface SheetProps {
  visible: boolean
  onClose: () => void
  children: ReactNode
}

export function Sheet({ visible, onClose, children }: SheetProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      {visible ? children : null}
    </Modal>
  )
}

interface SheetLayoutProps {
  title: string
  onClose: () => void
  footer?: ReactNode
  children: ReactNode
}

export function SheetLayout({ title, onClose, footer, children }: SheetLayoutProps) {
  const theme = useTheme()
  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: LAYOUT.gutter,
          paddingTop: SPACE.lg,
          paddingBottom: SPACE.sm,
          borderBottomWidth: HAIRLINE,
          borderBottomColor: theme.border,
        }}
      >
        <AppText variant="titleLg">{title}</AppText>
        <Button label="Close" variant={BUTTON_VARIANT.quiet} onPress={onClose} />
      </View>
      <ScrollView
        contentContainerStyle={{ padding: LAYOUT.gutter, gap: SPACE.xl }}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      {footer === undefined ? null : (
        <View
          style={{
            flexDirection: 'row',
            gap: SPACE.md,
            padding: LAYOUT.gutter,
            paddingBottom: SPACE.xl,
            borderTopWidth: HAIRLINE,
            borderTopColor: theme.border,
            backgroundColor: theme.background,
            boxShadow: theme.shadowStickyBar,
          }}
        >
          {footer}
        </View>
      )}
    </View>
  )
}
