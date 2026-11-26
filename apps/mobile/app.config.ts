import { APP_SCHEME } from '@auctionhouse/domain/marketplace'
import type { ExpoConfig } from 'expo/config'
import { APP_NAME } from './src/lib/brand.ts'
import { PALETTE } from './src/theme/tokens.ts'

const BUNDLE_IDENTIFIER = 'com.krimsy.app'
const SPLASH_IMAGE_WIDTH = 220

const ASSET = {
  icon: './assets/icon.png',
  adaptiveForeground: './assets/adaptive-icon-foreground.png',
  adaptiveMonochrome: './assets/adaptive-icon-monochrome.png',
  favicon: './assets/favicon.png',
  splash: './assets/splash-wordmark.png',
  splashDark: './assets/splash-wordmark-dark.png',
} as const

const config: ExpoConfig = {
  name: APP_NAME,
  slug: APP_SCHEME,
  scheme: APP_SCHEME,
  version: '0.1.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  icon: ASSET.icon,
  ios: {
    bundleIdentifier: BUNDLE_IDENTIFIER,
    supportsTablet: true,
    config: { usesNonExemptEncryption: false },
  },
  android: {
    package: BUNDLE_IDENTIFIER,
    predictiveBackGestureEnabled: true,
    adaptiveIcon: {
      foregroundImage: ASSET.adaptiveForeground,
      monochromeImage: ASSET.adaptiveMonochrome,
      backgroundColor: PALETTE.light.brand,
    },
  },
  web: {
    bundler: 'metro',
    output: 'single',
    favicon: ASSET.favicon,
    themeColor: PALETTE.light.background,
    backgroundColor: PALETTE.light.background,
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    'expo-web-browser',
    'expo-font',
    [
      'expo-splash-screen',
      {
        image: ASSET.splash,
        imageWidth: SPLASH_IMAGE_WIDTH,
        backgroundColor: PALETTE.light.background,
        dark: {
          image: ASSET.splashDark,
          backgroundColor: PALETTE.dark.background,
        },
      },
    ],
  ],
  experiments: { typedRoutes: true },
}

export default config
