import { focusManager, onlineManager } from '@tanstack/react-query'
import * as Network from 'expo-network'
import { useEffect } from 'react'
import { AppState } from 'react-native'

const ACTIVE = 'active'
const WEB = 'web'

export function useRefreshOnForeground() {
  useEffect(() => {
    if (process.env.EXPO_OS === WEB) {
      return
    }
    const appState = AppState.addEventListener('change', (status) => {
      focusManager.setFocused(status === ACTIVE)
    })
    const network = Network.addNetworkStateListener((state) => {
      onlineManager.setOnline(state.isConnected !== false)
    })
    return () => {
      appState.remove()
      network.remove()
    }
  }, [])
}
