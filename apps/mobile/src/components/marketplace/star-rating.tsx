import { MAX_RATING } from '@auctionhouse/domain'
import { View } from 'react-native'
import { Icon } from '@/components/ui/icon'
import { ICON_SIZE, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { ratingLabel } from './rating'

const POSITIONS = Array.from({ length: MAX_RATING }, (_, index) => index + 1)

export function StarRating({ rating }: { rating: number }) {
  const theme = useTheme()
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={ratingLabel(rating)}
      style={{ flexDirection: 'row', gap: SPACE.xxs }}
    >
      {POSITIONS.map((position) => (
        <Icon
          key={position}
          name="star"
          size={ICON_SIZE.sm}
          color={position <= rating ? theme.star : theme.borderStrong}
        />
      ))}
    </View>
  )
}
