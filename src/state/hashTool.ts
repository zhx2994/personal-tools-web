import { useEffect, useState } from 'react'

export const TOOL_IDS = ['json', 'base64', 'url', 'url-params', 'timestamp'] as const
export type ToolId = (typeof TOOL_IDS)[number]
const ACTIVE_TOOL_KEY = 'personal-tools:active-tool'

export function parseToolHash(hash: string): ToolId | null {
  const candidate = hash.replace(/^#\//, '')
  return TOOL_IDS.includes(candidate as ToolId) ? (candidate as ToolId) : null
}

export function toolHash(tool: ToolId): string {
  return `#/${tool}`
}

export function readStoredTool(): ToolId | null {
  const value = window.localStorage.getItem(ACTIVE_TOOL_KEY)
  return TOOL_IDS.includes(value as ToolId) ? (value as ToolId) : null
}

function initialTool(): ToolId {
  if (location.hash) return parseToolHash(location.hash) ?? 'json'
  return readStoredTool() ?? 'json'
}

export function useHashTool() {
  const [tool, setToolState] = useState<ToolId>(initialTool)

  useEffect(() => {
    if (!parseToolHash(location.hash)) history.replaceState(null, '', toolHash(tool))
    const onHashChange = () => {
      const nextTool = parseToolHash(location.hash)
      if (nextTool) {
        setToolState(nextTool)
        return
      }
      history.replaceState(null, '', toolHash('json'))
      setToolState('json')
    }
    addEventListener('hashchange', onHashChange)
    return () => removeEventListener('hashchange', onHashChange)
  }, [tool])

  useEffect(() => window.localStorage.setItem(ACTIVE_TOOL_KEY, tool), [tool])

  const setTool = (next: ToolId) => {
    if (location.hash === toolHash(next)) setToolState(next)
    else location.hash = toolHash(next)
  }

  return [tool, setTool] as const
}
