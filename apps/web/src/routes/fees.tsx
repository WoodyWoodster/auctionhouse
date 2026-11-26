import { createFileRoute } from '@tanstack/react-router'
import { CONTENT_PAGE, contentHead } from '#/components/content/content-pages'
import { FeesPage } from '#/components/content/pages/FeesPage'

export const Route = createFileRoute('/fees')({
  head: () => contentHead(CONTENT_PAGE.fees),
  component: FeesPage,
})
