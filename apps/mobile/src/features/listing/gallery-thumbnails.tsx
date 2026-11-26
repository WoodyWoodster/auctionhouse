import type { ListingImage } from '@auctionhouse/api-client'
import { type ComponentRef, useEffect, useRef } from 'react'
import { Pressable, ScrollView } from 'react-native'
import { Thumbnail } from '@/components/ui/thumbnail'
import {
  FOCUS_BORDER,
  LAYOUT,
  PRESSED_OPACITY,
  RADIUS,
  SPACE,
  THUMBNAIL_SIZE,
} from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const RING_GAP = SPACE.xxs
const UNSELECTED_RING = 'transparent'
const THUMB_STEP =
  THUMBNAIL_SIZE.md + (FOCUS_BORDER + RING_GAP) * 2 + SPACE.xs

interface GalleryThumbnailsProps {
  images: readonly ListingImage[]
  selectedIndex: number
  viewportWidth: number
  onSelect: (index: number) => void
}

export function GalleryThumbnails({
  images,
  selectedIndex,
  viewportWidth,
  onSelect,
}: GalleryThumbnailsProps) {
  const theme = useTheme()
  const stripRef = useRef<ComponentRef<typeof ScrollView>>(null)

  useEffect(() => {
    const centred = selectedIndex * THUMB_STEP - (viewportWidth - THUMB_STEP) / 2
    stripRef.current?.scrollTo({ x: Math.max(0, centred), animated: true })
  }, [selectedIndex, viewportWidth])

  return (
    <ScrollView
      ref={stripRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      accessibilityLabel="Choose a photo"
      contentContainerStyle={{
        paddingHorizontal: LAYOUT.gutter - FOCUS_BORDER - RING_GAP,
        gap: SPACE.xs,
      }}
    >
      {images.map((image, position) => {
        const isSelected = position === selectedIndex
        return (
          <Pressable
            key={image.url}
            accessibilityRole="tab"
            accessibilityLabel={`Photo ${position + 1} of ${images.length}`}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(position)}
            style={({ pressed }) => ({
              padding: RING_GAP,
              borderWidth: FOCUS_BORDER,
              borderRadius: RADIUS.md,
              borderCurve: 'continuous',
              borderColor: isSelected ? theme.primary : UNSELECTED_RING,
              opacity: pressed ? PRESSED_OPACITY : 1,
            })}
          >
            <Thumbnail
              path={image.url}
              size={THUMBNAIL_SIZE.md}
              radius="sm"
              recyclingKey={image.url}
            />
          </Pressable>
        )
      })}
    </ScrollView>
  )
}
