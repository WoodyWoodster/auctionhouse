import { Stack } from 'expo-router/stack'
import { useStackOptions } from './use-stack-options'

export function TabStack({ title }: { title: string }) {
  const options = useStackOptions()
  return (
    <Stack screenOptions={options}>
      <Stack.Screen name="index" options={{ title }} />
    </Stack>
  )
}
