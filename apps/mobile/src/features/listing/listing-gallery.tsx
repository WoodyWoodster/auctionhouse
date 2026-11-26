import type { ListingImage } from '@auctionhouse/api-client'
import { Image } from 'expo-image'
import { type ComponentRef, useMemo, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  PixelRatio,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { photoUrl } from '@/lib/photo-url'
import {
  HAIRLINE,
  ICON_SIZE,
  PHOTO_ASPECT_RATIO,
  RADIUS,
  SPACE,
} from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { GalleryThumbnails } from './gallery-thumbnails'

const MAX_GALLERY_WIDTH = 640
const SCROLL_EVENT_INTERVAL_MS = 16
const PAGE_ACTION = { next: 'increment', previous: 'decrement' } as const
const PAGE_ACTIONS = [
  { name: PAGE_ACTION.next },
  { name: PAGE_ACTION.previous },
] as const

interface ListingGalleryProps {
  title: string
  images: readonly ListingImage[]
}

function PhotoCounter({ index, count }: { index: number; count: number }) {
  const theme = useTheme()
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        position: 'absolute',
        right: SPACE.md,
        bottom: SPACE.md,
        paddingHorizontal: SPACE.sm,
        paddingVertical: SPACE.xxs,
        borderRadius: RADIUS.sm,
        borderCurve: 'continuous',
        borderWidth: HAIRLINE,
        borderColor: theme.border,
        backgroundColor: theme.raised,
      }}
    >
      <AppText variant="caption" tabular>
        {index + 1} / {count}
      </AppText>
    </View>
  )
}

export function ListingGallery({ title, images }: ListingGalleryProps) {
  const theme = useTheme()
  const { width: windowWidth } = useWindowDimensions()
  const width = Math.min(windowWidth, MAX_GALLERY_WIDTH)
  const height = width / PHOTO_ASPECT_RATIO
  const stageRef = useRef<ComponentRef<typeof ScrollView>>(null)
  const requestedIndex = useRef<number | null>(null)
  const [index, setIndex] = useState(0)
  const ordered = useMemo(
    () => [...images].sort((a, b) => a.position - b.position),
    [images],
  )
  const hasSeveral = ordered.length > 1

  function followScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const page = Math.round(event.nativeEvent.contentOffset.x / width)
    if (requestedIndex.current !== null) {
      if (page === requestedIndex.current) {
        requestedIndex.current = null
      }
      return
    }
    setIndex(Math.min(Math.max(page, 0), ordered.length - 1))
  }

  function show(next: number) {
    if (next < 0 || next >= ordered.length) {
      return
    }
    requestedIndex.current = next
    stageRef.current?.scrollTo({ x: next * width, animated: true })
    setIndex(next)
  }

  function step(event: AccessibilityActionEvent) {
    show(event.nativeEvent.actionName === PAGE_ACTION.next ? index + 1 : index - 1)
  }

  if (ordered.length === 0) {
    return (
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel="This listing has no photos"
        style={{
          width,
          height,
          alignSelf: 'center',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.surface,
        }}
      >
        <Icon name="photo" color={theme.matForeground} size={ICON_SIZE.xl} />
      </View>
    )
  }

  return (
    <View style={{ alignSelf: 'center', width, gap: SPACE.sm }}>
      <View>
        <ScrollView
          ref={stageRef}
          horizontal
          pagingEnabled
          scrollEnabled={hasSeveral}
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={SCROLL_EVENT_INTERVAL_MS}
          onScroll={followScroll}
          onScrollBeginDrag={() => {
            requestedIndex.current = null
          }}
          {...(hasSeveral
            ? {
                accessibilityRole: 'adjustable' as const,
                accessibilityLabel: `Photos of ${title}`,
                accessibilityValue: {
                  text: `Photo ${index + 1} of ${ordered.length}`,
                },
                accessibilityActions: PAGE_ACTIONS,
                onAccessibilityAction: step,
              }
            : {})}
        >
          {ordered.map((image, position) => (
            <Image
              key={image.url}
              source={{ uri: photoUrl(image.url, width, PixelRatio.get()) }}
              style={{ width, height, backgroundColor: theme.surface }}
              contentFit="contain"
              priority={position === 0 ? 'high' : 'normal'}
              accessibilityLabel={
                hasSeveral
                  ? `${title}, photo ${position + 1} of ${ordered.length}`
                  : title
              }
            />
          ))}
        </ScrollView>
        {hasSeveral ? (
          <PhotoCounter index={index} count={ordered.length} />
        ) : null}
      </View>
      {hasSeveral ? (
        <GalleryThumbnails
          images={ordered}
          selectedIndex={index}
          viewportWidth={width}
          onSelect={show}
        />
      ) : null}
    </View>
  )
}
