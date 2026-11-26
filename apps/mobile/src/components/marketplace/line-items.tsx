import type { OrderLine } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { SPACE } from '@/theme/tokens'

export function LineItems({ lines }: { lines: readonly OrderLine[] }) {
  return (
    <View style={{ gap: SPACE.xxs }}>
      {lines.map((line) => (
        <AppText key={line.id} weight="medium">
          {line.quantity === 1 ? line.title : `${line.title} (${line.quantity})`}
        </AppText>
      ))}
    </View>
  )
}
