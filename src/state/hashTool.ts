import { useCallback, useEffect, useState } from 'react'

export const TOOL_IDS = [
  'json',
  'base64',
  'url',
  'url-params',
  'escape',
  'jwt',
  'hash',
  'diff',
  'timestamp',
  'cron',
  'uuid',
] as const
export type ToolId = (typeof TOOL_IDS)[number]
export type ActiveView = 'home' | ToolId

export function isToolId(value: string | null | undefined): value is ToolId {
  return Boolean(value && TOOL_IDS.includes(value as ToolId))
}

export function parseToolHash(hash: string): ToolId | null {
  const candidate = hash.replace(/^#\//, '')
  return isToolId(candidate) ? candidate : null
}

export function parseViewHash(hash: string): ActiveView | null {
  if (hash === '' || hash === '#' || hash === '#/') return 'home'
  return parseToolHash(hash)
}

export function toolHash(tool: ToolId): string {
  return `#/${tool}`
}

export function viewHash(view: ActiveView): string {
  return view === 'home' ? '#/' : toolHash(view)
}

function initialView(): ActiveView {
  return parseViewHash(location.hash) ?? 'home'
}

export function useHashView() {
  const [view, setViewState] = useState<ActiveView>(initialView)

  useEffect(() => {
    if (!parseViewHash(location.hash)) {
      history.replaceState(null, '', '#/')
    }

    const onHashChange = () => {
      const nextView = parseViewHash(location.hash)
      if (nextView) {
        setViewState(nextView)
        return
      }
      history.replaceState(null, '', '#/')
      setViewState('home')
    }

    addEventListener('hashchange', onHashChange)
    return () => removeEventListener('hashchange', onHashChange)
  }, [])

  const setView = useCallback((next: ActiveView) => {
    const targetHash = viewHash(next)
    setViewState(next)
    if (next === 'home' && (location.hash === '' || location.hash === '#' || location.hash === '#/')) {
      return
    }
    if (location.hash !== targetHash) {
      location.hash = targetHash
    }
  }, [])

  return [view, setView] as const
}
