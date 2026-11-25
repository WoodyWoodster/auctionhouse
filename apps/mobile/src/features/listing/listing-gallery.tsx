import type { ListingImage } from '@auctionhouse/api-client'
import { Image } from 'expo-image'
import { useState } from 'react'
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { absoluteUrl } from '@/lib/config'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const MAX_GALLERY_WIDTH = 640

interface ListingGalleryProps {
  title: string
  images: readonly ListingImage[]
}

export function ListingGallery({ title, images }: ListingGalleryProps) {
  const theme = useTheme()
  const { width: windowWidth } = useWindowDimensions()
  const width = Math.min(windowWidth, MAX_GALLERY_WIDTH)
  const [index, setIndex] = useState(0)
  const ordered = [...images].sort((a, b) => a.position - b.position)

  function onScrollEnd(event: NativeSyntheticEvent<NativeScrollEvent>) {
    setIndex(Math.round(event.nativeEvent.contentOffset.x / width))
  }

  if (ordered.length === 0) {
    return (
      <View
        accessible
        accessibilityLabel="This listing has no photos"
        style={{
          width,
          height: width,
          alignSelf: 'center',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.muted,
        }}
      >
        <Icon name="photo" color={theme.mutedForeground} size={48} />
      </View>
    )
  }

  return (
    <View style={{ alignSelf: 'center', width, gap: SPACE.sm }}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        accessibilityRole="adjustable"
        accessibilityLabel={`Photos of ${title}`}
        accessibilityValue={{ text: `Photo ${index + 1} of ${ordered.length}` }}
      >
        {ordered.map((image, position) => (
          <Image
            key={image.url}
            source={{ uri: absoluteUrl(image.url) }}
            style={{ width, height: width, backgroundColor: theme.muted }}
            contentFit="contain"
            accessibilityLabel={`${title}, photo ${position + 1} of ${ordered.length}`}
          />
        ))}
      </ScrollView>
      {ordered.length > 1 ? (
        <AppText
          variant="caption"
          tone="muted"
          tabular
          style={{ textAlign: 'center' }}
        >
          Photo {index + 1} of {ordered.length}. Swipe for more.
        </AppText>
      ) : null}
    </View>
  )
}
