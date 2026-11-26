import { Image, type ImageLoadEventData } from 'expo-image'
import { useState } from 'react'
import { type DimensionValue, PixelRatio, View } from 'react-native'
import { photoUrl } from '@/lib/photo-url'
import { ICON_SIZE, PHOTO_ASPECT_RATIO, RADIUS } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { Icon, type IconName } from './icon'

const IMAGE_FIT = { cover: 'cover', contain: 'contain' } as const
type ImageFit = (typeof IMAGE_FIT)[keyof typeof IMAGE_FIT]

const COVER_RATIO = { min: 0.62, max: 1.6 } as const
const PHOTO_FADE_MS = 150
const FULL: DimensionValue = '100%'
const PLACEHOLDER_SHARE = 0.5
const DEFAULT_PLACEHOLDER: IconName = 'photo'

function fitFor({ source }: ImageLoadEventData): ImageFit {
  if (source.width === 0 || source.height === 0) {
    return IMAGE_FIT.cover
  }
  const ratio = source.width / source.height
  return ratio >= COVER_RATIO.min && ratio <= COVER_RATIO.max
    ? IMAGE_FIT.cover
    : IMAGE_FIT.contain
}

interface ThumbnailProps {
  path: string | undefined
  size?: number
  radius?: keyof typeof RADIUS
  recyclingKey?: string
  placeholderIcon?: IconName
}

export function Thumbnail({
  path,
  size,
  radius = 'lg',
  recyclingKey,
  placeholderIcon = DEFAULT_PLACEHOLDER,
}: ThumbnailProps) {
  const theme = useTheme()
  const [fit, setFit] = useState<ImageFit>(IMAGE_FIT.cover)
  const [failedPath, setFailedPath] = useState<string | null>(null)
  const iconSize =
    size === undefined ? ICON_SIZE.xl : Math.min(ICON_SIZE.xl, size * PLACEHOLDER_SHARE)

  return (
    <View
      style={{
        width: size ?? FULL,
        aspectRatio: PHOTO_ASPECT_RATIO,
        borderRadius: RADIUS[radius],
        borderCurve: 'continuous',
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.mat,
      }}
    >
      {path === undefined || path === failedPath ? (
        <Icon name={placeholderIcon} color={theme.matForeground} size={iconSize} />
      ) : (
        <Image
          source={{ uri: photoUrl(path, size, PixelRatio.get()) }}
          style={{ width: FULL, height: FULL }}
          contentFit={fit}
          transition={PHOTO_FADE_MS}
          onLoad={(event) => setFit(fitFor(event))}
          onError={() => setFailedPath(path)}
          {...(recyclingKey === undefined ? {} : { recyclingKey })}
        />
      )}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          backgroundColor: theme.matOverlay,
        }}
      />
    </View>
  )
}
