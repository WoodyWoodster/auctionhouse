import { createFileRoute } from '@tanstack/react-router'
import { CONTENT_PAGE, contentHead } from '#/components/content/content-pages'
import { PrivacyPage } from '#/components/content/pages/PrivacyPage'

export const Route = createFileRoute('/privacy')({
  head: () => contentHead(CONTENT_PAGE.privacy),
  component: PrivacyPage,
})
