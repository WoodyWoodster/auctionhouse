import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { AppState } from 'react-native'
import { sessionTransport } from '@/lib/api/client'
import { COOKIE_HEADER, SESSION_TRANSPORT } from '@/lib/api/cookie-header'
import { authClient } from '@/lib/auth/auth-client'
import { API_BASE_URL } from '@/lib/config'
import { QUERY_KEY } from '@/lib/query/keys'
import { createLiveChannel, type LiveSocket } from './live-channel'
import { liveSocketUrl } from './live-url'

const ACTIVE = 'active'

type HeaderSocketConstructor = new (
  url: string,
  protocols: string[] | null,
  options: { headers: Record<string, string> },
) => WebSocket

function adapt(socket: WebSocket): LiveSocket {
  const live: LiveSocket = {
    onopen: null,
    onmessage: null,
    onclose: null,
    close: (code) => socket.close(code),
  }
  socket.onopen = () => live.onopen?.()
  socket.onmessage = (event) => live.onmessage?.({ data: event.data })
  socket.onclose = (event) => live.onclose?.({ code: event.code })
  return live
}

async function openLiveSocket(): Promise<LiveSocket | null> {
  const url = liveSocketUrl(API_BASE_URL)
  if (sessionTransport === SESSION_TRANSPORT.browserCookies) {
    return adapt(new WebSocket(url))
  }
  const cookie = await authClient.getCookie()
  if (cookie.trim() === '') {
    return null
  }
  const NativeWebSocket = WebSocket as unknown as HeaderSocketConstructor
  return adapt(
    new NativeWebSocket(url, null, { headers: { [COOKIE_HEADER]: cookie } }),
  )
}

export function useLiveUpdates(userId: string | null) {
  const queryClient = useQueryClient()

  useEffect(() => {
    if (userId === null) {
      return
    }
    function refresh() {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEY.cart })
      void queryClient.invalidateQueries({ queryKey: QUERY_KEY.account })
      void queryClient.invalidateQueries({ queryKey: QUERY_KEY.conversations })
    }
    const channel = createLiveChannel({
      open: openLiveSocket,
      onChanged: refresh,
    })
    if (AppState.currentState === ACTIVE) {
      channel.start()
    }
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === ACTIVE) {
        refresh()
        channel.start()
      } else {
        channel.stop()
      }
    })
    return () => {
      subscription.remove()
      channel.stop()
    }
  }, [userId, queryClient])
}
