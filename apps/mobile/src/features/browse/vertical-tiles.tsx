import type { Catalogue, Listing } from '@auctionhouse/api-client'
import { Image } from 'expo-image'
import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Card } from '@/components/ui/card'
import { Icon, type IconName } from '@/components/ui/icon'
import { absoluteUrl } from '@/lib/config'
import {
  HAIRLINE,
  ICON_SIZE,
  RADIUS,
  SPACE,
} from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const COVER_SIZE = 88
const DEFAULT_ICON: IconName = 'tag'

const NICHE_ICON: Readonly<Record<string, IconName>> = {
  handmade: 'handmade',
  fashion: 'fashion',
  'music-gear': 'music',
}

function coverPhoto(
  verticalId: string,
  listings: readonly Listing[],
): string | undefined {
  return listings.find(
    (listing) => listing.verticalId === verticalId && listing.images.length > 0,
  )?.images[0]?.url
}

interface VerticalTilesProps {
  catalogue: Catalogue
  listings: readonly Listing[]
}

export function VerticalTiles({ catalogue, listings }: VerticalTilesProps) {
  const theme = useTheme()
  if (catalogue.verticals.length === 0) {
    return null
  }
  return (
    <View style={{ gap: SPACE.md }}>
      <AppText variant="title">Where to start</AppText>
      {catalogue.verticals.map((vertical) => {
        const photo = coverPhoto(vertical.id, listings)
        return (
          <Link
            key={vertical.id}
            href={{
              pathname: '/browse/[verticalId]',
              params: { verticalId: vertical.id },
            }}
            asChild
          >
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`${vertical.name}. ${vertical.description}`}
            >
              <Card
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: SPACE.md,
                  gap: SPACE.lg,
                }}
              >
                <View
                  style={{
                    width: COVER_SIZE,
                    height: COVER_SIZE,
                    borderRadius: RADIUS.lg,
                    borderCurve: 'continuous',
                    borderWidth: HAIRLINE,
                    borderColor: theme.border,
                    overflow: 'hidden',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: theme.primarySoft,
                  }}
                >
                  {photo === undefined ? (
                    <Icon
                      name={NICHE_ICON[vertical.id] ?? DEFAULT_ICON}
                      color={theme.primary}
                      size={ICON_SIZE.xl}
                    />
                  ) : (
                    <Image
                      source={{ uri: absoluteUrl(photo) }}
                      style={{ width: '100%', height: '100%' }}
                      contentFit="cover"
                    />
                  )}
                </View>
                <View style={{ flex: 1, gap: SPACE.xs }}>
                  <AppText variant="heading" accessibilityRole="text">
                    {vertical.name}
                  </AppText>
                  <AppText variant="detail" tone="muted">
                    {vertical.description}
                  </AppText>
                </View>
                <Icon name="arrow" color={theme.mutedForeground} />
              </Card>
            </Pressable>
          </Link>
        )
      })}
    </View>
  )
}
