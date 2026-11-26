import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Notice } from '@/components/ui/notice'
import { TextField } from '@/components/ui/text-field'
import { SPACE } from '@/theme/tokens'

const ANY_PRICE = 'Any'

interface PriceFieldsProps {
  minPrice: string
  maxPrice: string
  error: string | null
  onChange: (range: { minPrice: string; maxPrice: string }) => void
}

export function PriceFields({ minPrice, maxPrice, error, onChange }: PriceFieldsProps) {
  return (
    <View style={{ gap: SPACE.md }}>
      <AppText variant="titleSm">Price, in dollars</AppText>
      <View style={{ flexDirection: 'row', gap: SPACE.md }}>
        <View style={{ flex: 1 }}>
          <TextField
            label="Lowest"
            accessibilityLabel="Lowest price, in dollars"
            value={minPrice}
            onChangeText={(value) => onChange({ minPrice: value, maxPrice })}
            keyboardType="decimal-pad"
            placeholder={ANY_PRICE}
          />
        </View>
        <View style={{ flex: 1 }}>
          <TextField
            label="Highest"
            accessibilityLabel="Highest price, in dollars"
            value={maxPrice}
            onChangeText={(value) => onChange({ minPrice, maxPrice: value })}
            keyboardType="decimal-pad"
            placeholder={ANY_PRICE}
          />
        </View>
      </View>
      <Notice message={error} />
    </View>
  )
}
