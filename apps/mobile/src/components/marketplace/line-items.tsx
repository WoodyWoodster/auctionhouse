import type { OrderLine } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'

export function LineItems({ lines }: { lines: readonly OrderLine[] }) {
  return (
    <View style={{ gap: 2 }}>
      {lines.map((line) => (
        <AppText key={line.id} variant="label">
          {line.quantity === 1 ? line.title : `${line.title} (${line.quantity})`}
        </AppText>
      ))}
    </View>
  )
}
