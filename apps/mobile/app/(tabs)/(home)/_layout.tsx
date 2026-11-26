import { TabStack } from '@/components/navigation/tab-stack'
import { APP_NAME } from '@/lib/brand'

export default function Layout() {
  return <TabStack title={APP_NAME} showsWordmark />
}
