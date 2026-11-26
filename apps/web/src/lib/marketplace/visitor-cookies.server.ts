const PAIR_SEPARATOR = ';'
const NAME_SEPARATOR = '='
const HEADER_JOINER = '; '
const EXPIRED_PATTERN = /;\s*max-age=0\s*(;|$)/i

function nameOf(pair: string): string {
  const end = pair.indexOf(NAME_SEPARATOR)
  return end === -1 ? pair : pair.slice(0, end)
}

function pairsIn(cookieHeader: string | null): string[] {
  return (cookieHeader ?? '')
    .split(PAIR_SEPARATOR)
    .map((pair) => pair.trim())
    .filter((pair) => pair !== '')
}

export interface VisitorCookies {
  header: () => string | null
  accept: (setCookies: readonly string[]) => void
  issued: () => string[]
}

export function visitorCookies(cookieHeader: string | null): VisitorCookies {
  const held = new Map(
    pairsIn(cookieHeader).map((pair) => [nameOf(pair), pair]),
  )
  const issued = new Map<string, string>()

  function accept(setCookies: readonly string[]) {
    for (const setCookie of setCookies) {
      const [pair = ''] = pairsIn(setCookie)
      const name = nameOf(pair)
      issued.set(name, setCookie)
      if (EXPIRED_PATTERN.test(setCookie)) {
        held.delete(name)
      } else {
        held.set(name, pair)
      }
    }
  }

  return {
    header: () =>
      held.size === 0 ? null : [...held.values()].join(HEADER_JOINER),
    accept,
    issued: () => [...issued.values()],
  }
}
