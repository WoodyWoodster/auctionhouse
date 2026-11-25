import { TanStackDevtools } from '@tanstack/react-devtools'
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import type { ReactNode } from 'react'
import { NotFoundPage } from '#/components/site/PageMessage'
import { SiteFooter } from '#/components/site/SiteFooter'
import { SiteHeader } from '#/components/site/SiteHeader'
import { useLiveCart } from '#/lib/marketplace/use-live-cart'
import { getShell } from '#/lib/shell.functions'
import { SITE } from '#/lib/site'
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
  }),
  loader: () => getShell(),
  staleTime: Number.POSITIVE_INFINITY,
  shellComponent: RootDocument,
  component: RootLayout,
  notFoundComponent: NotFoundPage,
})

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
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
  const { user, cart, verticals } = Route.useLoaderData()
  useLiveCart(user !== null)

  return (
    <>
      <SiteHeader
        user={user}
        cartItemCount={cart?.itemCount ?? null}
        verticals={verticals}
      />
      <Outlet />
      <SiteFooter />
    </>
  )
}
