import handler from '@tanstack/react-start/server-entry'

const API_PATH_PREFIX = '/api/'
const PERMANENT_REDIRECT = 308

function canonicalUrl(
  request: Request,
  canonicalOrigin: string | undefined,
): string | null {
  if (!canonicalOrigin) {
    return null
  }
  const url = new URL(request.url)
  const canonical = new URL(canonicalOrigin)
  if (url.host === canonical.host) {
    return null
  }
  url.protocol = canonical.protocol
  url.host = canonical.host
  return url.toString()
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url)
    if (pathname.startsWith(API_PATH_PREFIX)) {
      return env.API.fetch(request)
    }
    const redirectTo = canonicalUrl(request, env.CANONICAL_ORIGIN)
    if (redirectTo !== null) {
      return Response.redirect(redirectTo, PERMANENT_REDIRECT)
    }
    return handler.fetch(request)
  },
} satisfies ExportedHandler<Env>
