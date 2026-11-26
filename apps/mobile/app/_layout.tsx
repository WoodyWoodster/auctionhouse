import { Stack } from 'expo-router/stack'
import { StatusBar } from 'expo-status-bar'
import { AppProviders } from '@/components/app-providers'
import { useStackOptions } from '@/components/navigation/use-stack-options'
import { APP_NAME } from '@/lib/brand'
import { FontProvider } from '@/theme/fonts'

function RootStack() {
  const options = useStackOptions()
  return (
    <Stack screenOptions={options}>
      <Stack.Screen
        name="(tabs)"
        options={{ headerShown: false, title: APP_NAME }}
      />
      <Stack.Screen name="listing/[id]" options={{ title: 'Listing' }} />
      <Stack.Screen name="shop/[id]" options={{ title: 'Shop' }} />
      <Stack.Screen name="browse/[verticalId]" options={{ title: 'Browse' }} />
      <Stack.Screen name="orders/index" options={{ title: 'Your orders' }} />
      <Stack.Screen name="orders/[id]" options={{ title: 'Order' }} />
      <Stack.Screen name="messages/[id]" options={{ title: 'Conversation' }} />
      <Stack.Screen name="selling/listings" options={{ title: 'Your listings' }} />
      <Stack.Screen name="selling/sales" options={{ title: 'Your sales' }} />
      <Stack.Screen
        name="sign-in"
        options={{ title: 'Sign in', presentation: 'modal' }}
      />
      <Stack.Screen
        name="sign-up"
        options={{ title: 'Create an account', presentation: 'modal' }}
      />
    </Stack>
  )
}

export default function RootLayout() {
  return (
    <FontProvider>
      <AppProviders>
        <StatusBar style="auto" />
        <RootStack />
      </AppProviders>
    </FontProvider>
  )
}
