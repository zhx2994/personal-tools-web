import { useCallback, useEffect, useRef, useState } from 'react'
import { isToolId, type ActiveView, type ToolId } from './hashTool'

const PREFIX = 'personal-tools:'
const PINNED_TOOLS_KEY = `${PREFIX}pinned-tools`
const RECENT_TOOLS_KEY = `${PREFIX}recent-tools`
const MAX_RECENT_TOOLS = 6

export const draftKey = (tool: ToolId): string => `${PREFIX}draft:${tool}`

export function readDraft(tool: ToolId): string {
  return window.localStorage.getItem(draftKey(tool)) ?? ''
}

export function writeDraft(tool: ToolId, value: string): void {
  if (value) window.localStorage.setItem(draftKey(tool), value)
  else window.localStorage.removeItem(draftKey(tool))
}

export function hasDraft(tool: ToolId): boolean {
  return readDraft(tool).trim().length > 0
}

export function clearPersonalToolsData(): void {
  for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
    const key = window.localStorage.key(index)
    if (key?.startsWith(PREFIX)) window.localStorage.removeItem(key)
  }
}

function readToolList(key: string): ToolId[] {
  const raw = window.localStorage.getItem(key)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return Array.from(new Set(parsed.filter((item): item is ToolId => typeof item === 'string' && isToolId(item))))
  } catch {
    return []
  }
}

function writeToolList(key: string, tools: ToolId[]): void {
  if (tools.length === 0) window.localStorage.removeItem(key)
  else window.localStorage.setItem(key, JSON.stringify(tools))
}

export function readPinnedTools(): ToolId[] {
  return readToolList(PINNED_TOOLS_KEY)
}

export function writePinnedTools(tools: ToolId[]): void {
  writeToolList(PINNED_TOOLS_KEY, tools)
}

export function readRecentTools(): ToolId[] {
  return readToolList(RECENT_TOOLS_KEY).slice(0, MAX_RECENT_TOOLS)
}

export function recordRecentTool(tool: ToolId): ToolId[] {
  const next = [tool, ...readRecentTools().filter((item) => item !== tool)].slice(0, MAX_RECENT_TOOLS)
  writeToolList(RECENT_TOOLS_KEY, next)
  return next
}

export function usePinnedTools(storageVersion: number) {
  const [pinnedTools, setPinnedTools] = useState<ToolId[]>(() => readPinnedTools())

  useEffect(() => {
    setPinnedTools(readPinnedTools())
  }, [storageVersion])

  const togglePin = useCallback((tool: ToolId) => {
    setPinnedTools((current) => {
      const next = current.includes(tool) ? current.filter((item) => item !== tool) : [tool, ...current]
      writePinnedTools(next)
      return next
    })
  }, [])

  return [pinnedTools, togglePin] as const
}

export function useRecentTools(activeView: ActiveView, storageVersion: number) {
  const [recentTools, setRecentTools] = useState<ToolId[]>(() => readRecentTools())

  useEffect(() => {
    setRecentTools(readRecentTools())
  }, [storageVersion])

  useEffect(() => {
    if (activeView === 'home') return
    setRecentTools(recordRecentTool(activeView))
  }, [activeView])

  return recentTools
}

export function useDraft(tool: ToolId) {
  return useStoredDraft(tool, '', (raw) => raw, (value) => value)
}

export function useStoredDraft<T>(
  tool: ToolId,
  initialValue: T,
  parse: (raw: string) => T,
  serialize: (value: T) => string,
  options?: { skipInitialWrite?: boolean },
) {
  const skipInitialWrite = options?.skipInitialWrite ?? false
  const isFirstRenderRef = useRef(true)

  const [value, setValue] = useState<T>(() => {
    const raw = readDraft(tool)
    if (!raw) return initialValue
    try {
      return parse(raw)
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    if (skipInitialWrite && isFirstRenderRef.current) {
      isFirstRenderRef.current = false
      return
    }
    isFirstRenderRef.current = false
    writeDraft(tool, serialize(value))
  }, [tool, value, serialize, skipInitialWrite])

  return [value, setValue] as const
}
