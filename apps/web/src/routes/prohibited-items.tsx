import { createFileRoute } from '@tanstack/react-router'
import { CONTENT_PAGE, contentHead } from '#/components/content/content-pages'
import { ProhibitedItemsPage } from '#/components/content/pages/ProhibitedItemsPage'

export const Route = createFileRoute('/prohibited-items')({
  head: () => contentHead(CONTENT_PAGE.prohibitedItems),
  component: ProhibitedItemsPage,
})
