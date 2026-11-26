import { createFileRoute } from '@tanstack/react-router'
import { CONTENT_PAGE, contentHead } from '#/components/content/content-pages'
import { ProtectionPage } from '#/components/content/pages/ProtectionPage'

export const Route = createFileRoute('/buyer-protection')({
  head: () => contentHead(CONTENT_PAGE.buyerProtection),
  component: ProtectionPage,
})
