import { TanStackDevtools } from '@tanstack/react-devtools'
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import type { ReactNode } from 'react'
import { NavigationProgress } from '#/components/site/NavigationProgress'
import { ErrorPage, NotFoundPage } from '#/components/site/PageMessage'
import { SiteFooter } from '#/components/site/SiteFooter'
import { RegionNotice } from '#/components/site/RegionNotice'
import { SiteHeader } from '#/components/site/SiteHeader'
import { useLiveCart } from '#/lib/marketplace/use-live-cart'
import { keepOnFailedRefresh, useLastLoaded } from '#/lib/refresh'
import { getShell } from '#/lib/shell.functions'
import { SITE } from '#/lib/site'
import { THEME_INIT_SCRIPT } from '#/lib/theme'
import { ShellProvider } from '#/lib/use-shell'
import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: SITE.name },
      { name: 'description', content: SITE.description },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
    scripts: [{ children: THEME_INIT_SCRIPT }],
  }),
  loader: ({ cause }) => keepOnFailedRefresh(cause, () => getShell()),
  staleTime: Number.POSITIVE_INFINITY,
  shellComponent: RootDocument,
  component: RootLayout,
  notFoundComponent: NotFoundPage,
})

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="flex flex-col antialiased">
        {children}
        {import.meta.env.DEV ? (
          <TanStackDevtools
            config={{ position: 'bottom-right' }}
            plugins={[
              {
                name: 'TanStack Router',
                render: <TanStackRouterDevtoolsPanel />,
              },
            ]}
          />
        ) : null}
        <Scripts />
      </body>
    </html>
  )
}

function RootLayout() {
  const loaded = Route.useLoaderData()
  const shell = useLastLoaded(loaded, Route.id).value
  useLiveCart(shell !== null && shell.user !== null)

  if (shell === null) {
    return <ErrorPage />
  }

  return (
    <ShellProvider value={shell}>
      <NavigationProgress />
      <SiteHeader
        user={shell.user}
        account={shell.account}
        cartItemCount={shell.cart?.itemCount ?? null}
        verticals={shell.verticals}
      />
      <RegionNotice visitor={shell.visitor} />
      <Outlet />
      <SiteFooter />
    </ShellProvider>
  )
}
