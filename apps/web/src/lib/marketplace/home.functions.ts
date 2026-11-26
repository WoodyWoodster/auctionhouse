import { createServerFn } from '@tanstack/react-start'
import { gradeListings, NO_FILTERS } from '@auctionhouse/api-client'
import { loadBrowse } from './browse.server'
import { loadCatalogue } from './catalogue.server'
import { composeHomeView, type HomeView } from './home-view'

export const getHomeView = createServerFn({ method: 'GET' }).handler(
  async (): Promise<HomeView> => {
    const [catalogue, newest] = await Promise.all([
      loadCatalogue(),
      loadBrowse({}, NO_FILTERS),
    ])
    return composeHomeView(
      catalogue.verticals,
      gradeListings(catalogue, newest?.listings ?? []),
    )
  },
)
