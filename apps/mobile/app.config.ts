import { APP_SCHEME } from '@auctionhouse/domain/marketplace'
import type { ExpoConfig } from 'expo/config'
import { APP_NAME } from './src/lib/brand.ts'

const BUNDLE_IDENTIFIER = 'com.krimsy.app'
const BACKGROUND = { light: '#f1f2ee', dark: '#1a161c' } as const

const config: ExpoConfig = {
  name: APP_NAME,
  slug: APP_SCHEME,
  scheme: APP_SCHEME,
  version: '0.1.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: BUNDLE_IDENTIFIER,
    supportsTablet: true,
    config: { usesNonExemptEncryption: false },
  },
  android: {
    package: BUNDLE_IDENTIFIER,
    predictiveBackGestureEnabled: true,
  },
  web: { bundler: 'metro', output: 'single' },
  plugins: [
    'expo-router',
    'expo-secure-store',
    'expo-web-browser',
    [
      'expo-splash-screen',
      {
        backgroundColor: BACKGROUND.light,
        dark: { backgroundColor: BACKGROUND.dark },
      },
    ],
  ],
  experiments: { typedRoutes: true },
}

export default config
