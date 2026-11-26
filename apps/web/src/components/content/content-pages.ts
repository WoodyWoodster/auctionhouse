import type { ComponentType } from 'react'
import { ROUTES, SITE, pageTitle } from '#/lib/site'

export type ContentRoute =
  | typeof ROUTES.help
  | typeof ROUTES.fees
  | typeof ROUTES.buyerProtection
  | typeof ROUTES.prohibitedItems
  | typeof ROUTES.terms
  | typeof ROUTES.privacy

export const CONTENT_LAST_UPDATED = '2026-11-26'

export const CONTENT_AREA_NAME = 'Help and policies'

export const DRAFT_LABEL = 'Draft'

export interface ContentPageSummary {
  path: ContentRoute
  title: string
  summary: string
  description: string
  isDraft: boolean
}

export const CONTENT_PAGE = {
  help: {
    path: ROUTES.help,
    title: 'Help',
    summary: 'How the cart, shipping, messages, reports and payouts work.',
    description: `How ${SITE.name} works: one cart across sellers, shipping, messaging a seller, reporting a listing, and when sellers are paid.`,
    isDraft: false,
  },
  fees: {
    path: ROUTES.fees,
    title: 'Fees',
    summary: 'What selling costs, what buying costs, and worked examples.',
    description: `What it costs to sell and buy on ${SITE.name}, with worked examples and the rules for when sellers are paid.`,
    isDraft: false,
  },
  buyerProtection: {
    path: ROUTES.buyerProtection,
    title: `${SITE.name} Protection`,
    summary: 'How your payment is held, and what happens if something is wrong.',
    description: `How buying on ${SITE.name} is protected: your payment is held until delivery, and you can report a problem before the seller is paid.`,
    isDraft: false,
  },
  prohibitedItems: {
    path: ROUTES.prohibitedItems,
    title: 'Prohibited items',
    summary: 'What cannot be sold, how screening works, and how to ask for a review.',
    description: `What cannot be sold on ${SITE.name}, how listings and messages are screened, and how a seller asks for a review of a removal.`,
    isDraft: false,
  },
  terms: {
    path: ROUTES.terms,
    title: 'Terms of use',
    summary: 'The rules for buying and selling. Draft, pending legal review.',
    description: `Draft terms for buying and selling on ${SITE.name}, pending legal review.`,
    isDraft: true,
  },
  privacy: {
    path: ROUTES.privacy,
    title: 'Privacy',
    summary: 'What is collected and who handles it. Draft, pending legal review.',
    description: `Draft description of the personal data ${SITE.name} collects, why, and which companies process it. Pending legal review.`,
    isDraft: true,
  },
} as const satisfies Record<string, ContentPageSummary>

export const CONTENT_PAGES: readonly ContentPageSummary[] = [
  CONTENT_PAGE.help,
  CONTENT_PAGE.fees,
  CONTENT_PAGE.buyerProtection,
  CONTENT_PAGE.prohibitedItems,
  CONTENT_PAGE.terms,
  CONTENT_PAGE.privacy,
]

export interface ContentSectionDef {
  id: string
  title: string
  Body: ComponentType
}

const ROBOTS_NO_INDEX = { name: 'robots', content: 'noindex' } as const

export function contentHead(page: ContentPageSummary) {
  return {
    meta: [
      {
        title: pageTitle(
          page.isDraft ? `${page.title} (${DRAFT_LABEL.toLowerCase()})` : page.title,
        ),
      },
      { name: 'description', content: page.description },
      ...(page.isDraft ? [ROBOTS_NO_INDEX] : []),
    ],
  }
}

export function sectionHeadingId(sectionId: string): string {
  return `${sectionId}-heading`
}

export function sectionLabel(
  section: ContentSectionDef,
  index: number,
  isNumbered: boolean,
): string {
  return isNumbered ? `${index + 1}. ${section.title}` : section.title
}
