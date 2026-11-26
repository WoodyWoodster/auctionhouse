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
import { ICON_SIZE, PHOTO_ASPECT_RATIO, RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const MAX_GALLERY_WIDTH = 640
const DOT_SIZE = 8
const ACTIVE_DOT_WIDTH = 20

interface ListingGalleryProps {
  title: string
  images: readonly ListingImage[]
}

function PageDots({ count, index }: { count: number; index: number }) {
  const theme = useTheme()
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ flexDirection: 'row', justifyContent: 'center', gap: SPACE.xs }}
    >
      {Array.from({ length: count }, (_, position) => (
        <View
          key={position}
          style={{
            width: position === index ? ACTIVE_DOT_WIDTH : DOT_SIZE,
            height: DOT_SIZE,
            borderRadius: RADIUS.pill,
            backgroundColor:
              position === index ? theme.primary : theme.borderStrong,
          }}
        />
      ))}
    </View>
  )
}

export function ListingGallery({ title, images }: ListingGalleryProps) {
  const theme = useTheme()
  const { width: windowWidth } = useWindowDimensions()
  const width = Math.min(windowWidth, MAX_GALLERY_WIDTH)
  const height = width / PHOTO_ASPECT_RATIO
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
          height,
          alignSelf: 'center',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.muted,
        }}
      >
        <Icon name="photo" color={theme.mutedForeground} size={ICON_SIZE.hero} />
      </View>
    )
  }

  return (
    <View style={{ alignSelf: 'center', width, gap: SPACE.sm }}>
      <View>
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
              style={{ width, height, backgroundColor: theme.muted }}
              contentFit="contain"
              accessibilityLabel={`${title}, photo ${position + 1} of ${ordered.length}`}
            />
          ))}
        </ScrollView>
        {ordered.length > 1 ? (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              right: SPACE.md,
              bottom: SPACE.md,
              paddingHorizontal: SPACE.md,
              paddingVertical: SPACE.xs,
              borderRadius: RADIUS.pill,
              backgroundColor: theme.card,
              boxShadow: theme.shadowCard,
            }}
          >
            <AppText variant="caption" weight="semibold" tabular>
              Photo {index + 1} of {ordered.length}
            </AppText>
          </View>
        ) : null}
      </View>
      {ordered.length > 1 ? (
        <PageDots count={ordered.length} index={index} />
      ) : null}
    </View>
  )
}
