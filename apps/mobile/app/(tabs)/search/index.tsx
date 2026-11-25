import { WithCatalogue } from '@/components/ui/with-catalogue'
import { SearchScreen } from '@/features/browse/search-screen'

export default function SearchRoute() {
  return (
    <WithCatalogue>
      {(catalogue) => <SearchScreen catalogue={catalogue} />}
    </WithCatalogue>
  )
}
