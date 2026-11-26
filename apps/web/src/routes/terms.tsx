import { createFileRoute } from '@tanstack/react-router'
import { CONTENT_PAGE, contentHead } from '#/components/content/content-pages'
import { TermsPage } from '#/components/content/pages/TermsPage'

export const Route = createFileRoute('/terms')({
  head: () => contentHead(CONTENT_PAGE.terms),
  component: TermsPage,
})
