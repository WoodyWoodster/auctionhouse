import { WithCatalogue } from '@/components/ui/with-catalogue'
import { HomeScreen } from '@/features/browse/home-screen'

export default function HomeRoute() {
  return (
    <WithCatalogue>
      {(catalogue) => <HomeScreen catalogue={catalogue} />}
    </WithCatalogue>
  )
}
