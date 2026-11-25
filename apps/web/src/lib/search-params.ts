const QUERY_PREFIX = '?'

export function parseSearch(searchString: string): Record<string, string | string[]> {
  const params = new URLSearchParams(searchString)
  const search: Record<string, string | string[]> = {}
  for (const key of new Set(params.keys())) {
    const values = params.getAll(key)
    const [only] = values
    search[key] = values.length === 1 && only !== undefined ? only : values
  }
  return search
}

export function stringifySearch(search: Record<string, unknown>): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(search)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (typeof item === 'string' || typeof item === 'number') {
        params.append(key, String(item))
      }
    }
  }
  const query = params.toString()
  return query === '' ? '' : `${QUERY_PREFIX}${query}`
}
