import handler from '@tanstack/react-start/server-entry'

const API_PATH_PREFIX = '/api/'

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (new URL(request.url).pathname.startsWith(API_PATH_PREFIX)) {
      return env.API.fetch(request)
    }
    return handler.fetch(request)
  },
} satisfies ExportedHandler<Env>
