import { expoClient } from '@better-auth/expo/client'
import { APP_SCHEME } from '@auctionhouse/domain'
import { createAuthClient } from 'better-auth/react'
import * as SecureStore from 'expo-secure-store'
import { API_BASE_URL } from '@/lib/config'

export const authClient = createAuthClient({
  baseURL: API_BASE_URL,
  plugins: [
    expoClient({
      scheme: APP_SCHEME,
      storagePrefix: APP_SCHEME,
      storage: SecureStore,
    }),
  ],
})
