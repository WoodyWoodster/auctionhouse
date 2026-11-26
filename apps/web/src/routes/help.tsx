import { createFileRoute } from '@tanstack/react-router'
import { CONTENT_PAGE, contentHead } from '#/components/content/content-pages'
import { HelpPage } from '#/components/content/pages/HelpPage'

export const Route = createFileRoute('/help')({
  head: () => contentHead(CONTENT_PAGE.help),
  component: HelpPage,
})
