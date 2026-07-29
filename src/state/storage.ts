import { useEffect, useState } from 'react'
import type { ToolId } from './hashTool'

const PREFIX = 'personal-tools:'
export const draftKey = (tool: ToolId): string => `${PREFIX}draft:${tool}`

export function readDraft(tool: ToolId): string {
  return window.localStorage.getItem(draftKey(tool)) ?? ''
}

export function writeDraft(tool: ToolId, value: string): void {
  if (value) window.localStorage.setItem(draftKey(tool), value)
  else window.localStorage.removeItem(draftKey(tool))
}

export function clearPersonalToolsData(): void {
  for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
    const key = window.localStorage.key(index)
    if (key?.startsWith(PREFIX)) window.localStorage.removeItem(key)
  }
}

export function useDraft(tool: ToolId) {
  return useStoredDraft(tool, '', (raw) => raw, (value) => value)
}

export function useStoredDraft<T>(
  tool: ToolId,
  initialValue: T,
  parse: (raw: string) => T,
  serialize: (value: T) => string,
) {
  const [value, setValue] = useState<T>(() => {
    const raw = readDraft(tool)
    if (!raw) return initialValue
    try {
      return parse(raw)
    } catch {
      return initialValue
    }
  })
  useEffect(() => writeDraft(tool, serialize(value)), [tool, value, serialize])
  return [value, setValue] as const
}
