import { TanStackDevtools } from '@tanstack/react-devtools'
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import interLatinFont from '@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2?url'
import type { ReactNode } from 'react'
import { NavigationProgress } from '#/components/site/NavigationProgress'
import { ErrorPage, NotFoundPage } from '#/components/site/PageMessage'
import { SiteFooter } from '#/components/site/SiteFooter'
import { RegionNotice } from '#/components/site/RegionNotice'
import { SiteHeader } from '#/components/site/SiteHeader'
import { SkipLink } from '#/components/site/SkipLink'
import { MAIN_CONTENT_ID } from '#/components/site/shell-layout'
import {
  liveCartWatcher,
  useLiveCart,
} from '#/lib/marketplace/use-live-cart'
import { keepOnFailedRefresh, useLastLoaded } from '#/lib/refresh'
import { getShell } from '#/lib/shell.functions'
import { BRAND_ASSET, SITE } from '#/lib/site'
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
      { name: 'theme-color', content: BRAND_ASSET.themeColor },
    ],
    links: [
      {
        rel: 'preload',
        href: interLatinFont,
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'anonymous',
      },
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: BRAND_ASSET.favicon, type: 'image/svg+xml' },
      { rel: 'apple-touch-icon', href: BRAND_ASSET.touchIcon },
    ],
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
    <html
      lang="en"
      className="scroll-pt-18 lg:scroll-pt-20"
      suppressHydrationWarning
    >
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
  useLiveCart(
    shell === null
      ? null
      : liveCartWatcher(shell.user?.id ?? null, shell.cart?.itemCount ?? 0),
  )

  if (shell === null) {
    return <ErrorPage />
  }

  return (
    <ShellProvider value={shell}>
      <SkipLink />
      <NavigationProgress />
      <SiteHeader
        user={shell.user}
        account={shell.account}
        isSeller={shell.isSeller}
        cartItemCount={shell.cart?.itemCount ?? null}
        verticals={shell.verticals}
      />
      <RegionNotice visitor={shell.visitor} />
      <div
        id={MAIN_CONTENT_ID}
        tabIndex={-1}
        className="flex flex-1 flex-col outline-none!"
      >
        <Outlet />
      </div>
      <SiteFooter />
    </ShellProvider>
  )
}
