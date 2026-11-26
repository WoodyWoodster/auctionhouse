import { AppText } from '@/components/ui/app-text'

export function ResultsHeading({ query }: { query: string }) {
  return query === '' ? null : (
    <AppText variant="titleLg">Results for "{query}"</AppText>
  )
}
