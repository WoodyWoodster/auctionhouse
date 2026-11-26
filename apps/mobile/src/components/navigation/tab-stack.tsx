import { Stack } from 'expo-router/stack'
import { Wordmark } from '@/components/brand/wordmark'
import { useStackOptions } from './use-stack-options'

function BrandTitle() {
  return <Wordmark />
}

interface TabStackProps {
  title: string
  showsWordmark?: boolean
}

export function TabStack({ title, showsWordmark = false }: TabStackProps) {
  const options = useStackOptions()
  return (
    <Stack screenOptions={options}>
      <Stack.Screen
        name="index"
        options={showsWordmark ? { title, headerTitle: BrandTitle } : { title }}
      />
    </Stack>
  )
}
