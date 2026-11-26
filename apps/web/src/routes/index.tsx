import { createFileRoute } from '@tanstack/react-router'
import { VerticalChips } from '#/components/catalogue/VerticalChips'
import { DepartmentShelf } from '#/components/home/DepartmentShelf'
import { HomeHero } from '#/components/home/HomeHero'
import { HowItWorks } from '#/components/home/HowItWorks'
import { JustListed } from '#/components/home/JustListed'
import { ProofStrip } from '#/components/home/ProofStrip'
import { SectionHeader } from '#/components/home/SectionHeader'
import { SellerBand } from '#/components/home/SellerBand'
import { CONTAINER_CLASS } from '#/lib/layout'
import { getHomeView } from '#/lib/marketplace/home.functions'
import { SITE } from '#/lib/site'
import { cn } from '#/lib/utils'

const DEPARTMENTS_HEADING_ID = 'departments-heading'
const HOME_TITLE = `${SITE.name}: vintage, handmade and secondhand from independent sellers`

export const Route = createFileRoute('/')({
  loader: () => getHomeView(),
  head: () => ({ meta: [{ title: HOME_TITLE }] }),
  component: HomePage,
})

function HomePage() {
  const { departments, justListed, shelves } = Route.useLoaderData()

  return (
    <main className="flex-1">
      <HomeHero listings={justListed} />
      <ProofStrip />
      <div
        className={cn(
          CONTAINER_CLASS,
          'flex flex-col gap-8 pt-6 sm:gap-12',
        )}
      >
        <JustListed listings={justListed} />
        {departments.length === 0 ? null : (
          <section aria-labelledby={DEPARTMENTS_HEADING_ID}>
            <SectionHeader
              id={DEPARTMENTS_HEADING_ID}
              title="Browse departments"
            />
            <VerticalChips verticals={departments} />
          </section>
        )}
        {shelves.map((shelf) => (
          <DepartmentShelf key={shelf.vertical.id} shelf={shelf} />
        ))}
        <HowItWorks />
        <SellerBand />
      </div>
    </main>
  )
}
