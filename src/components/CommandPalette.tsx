import { CornerDownLeft, Home, Search, Star, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import type { ActiveView, ToolId } from '../state/hashTool'
import { getCategoryLabel, matchesToolQuery, tools, type ToolDefinition } from '../tools/registry'

interface CommandPaletteProps {
  open: boolean
  activeView: ActiveView
  pinnedTools: ToolId[]
  recentTools: ToolId[]
  onClose: () => void
  onSelectView: (view: ActiveView) => void
}

type PaletteItem =
  | { kind: 'home'; id: 'home'; label: string; description: string; group: 'quick' }
  | { kind: 'tool'; id: ToolId; tool: ToolDefinition; group: 'recent' | 'all' | 'search' }

export function CommandPalette({
  open,
  activeView,
  pinnedTools,
  recentTools,
  onClose,
  onSelectView,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const pinnedSet = useMemo(() => new Set(pinnedTools), [pinnedTools])

  const items = useMemo<PaletteItem[]>(() => {
    const trimmed = query.trim().toLowerCase()
    const homeItem: PaletteItem = {
      kind: 'home',
      id: 'home',
      label: '返回全部工具',
      description: '查看工具总览与分类目录',
      group: 'quick',
    }

    if (trimmed) {
      const matchedTools: PaletteItem[] = tools
        .filter((tool) => matchesToolQuery(tool, trimmed))
        .map((tool) => ({ kind: 'tool', id: tool.id, tool, group: 'search' }))

      const homeMatches =
        activeView !== 'home' && ['首页', '全部', '目录', 'home', 'all'].some((k) => k.includes(trimmed) || trimmed.includes(k))

      return homeMatches ? [homeItem, ...matchedTools] : matchedTools
    }

    const result: PaletteItem[] = []
    if (activeView !== 'home') {
      result.push(homeItem)
    }

    const recentSet = new Set<ToolId>()
    for (const id of recentTools) {
      const tool = tools.find((item) => item.id === id)
      if (tool) {
        recentSet.add(id)
        result.push({ kind: 'tool', id: tool.id, tool, group: 'recent' })
      }
    }

    for (const tool of tools) {
      if (!recentSet.has(tool.id)) {
        result.push({ kind: 'tool', id: tool.id, tool, group: 'all' })
      }
    }

    return result
  }, [activeView, query, recentTools])

  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      setQuery('')
      setActiveIndex(0)
      inputRef.current?.focus()
      return
    }
    previousFocusRef.current?.focus()
    previousFocusRef.current = null
  }, [open])

  useEffect(() => {
    if (!open) return
    const onGlobalKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onGlobalKeyDown)
    return () => window.removeEventListener('keydown', onGlobalKeyDown)
  }, [open, onClose])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  if (!open) return null

  const safeIndex = items.length > 0 ? Math.min(activeIndex, items.length - 1) : -1

  const selectItem = (item: PaletteItem) => {
    onSelectView(item.id)
    onClose()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown' && items.length > 0) {
      event.preventDefault()
      setActiveIndex((current) => (current + 1) % items.length)
      return
    }
    if (event.key === 'ArrowUp' && items.length > 0) {
      event.preventDefault()
      setActiveIndex((current) => (current - 1 + items.length) % items.length)
      return
    }
    if (event.key === 'Enter' && safeIndex >= 0) {
      event.preventDefault()
      selectItem(items[safeIndex])
    }
  }

  const groupLabels: Record<PaletteItem['group'], string> = {
    quick: '快捷导航',
    recent: '最近使用',
    all: '全部工具',
    search: '搜索结果',
  }

  return (
    <div
      className="palette-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="palette-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="快速切换工具"
        onKeyDown={onKeyDown}
      >
        <div className="palette-search">
          <Search size={16} className="palette-search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索工具名称、分类或关键词…"
            aria-label="搜索工具"
            autoComplete="off"
            spellCheck={false}
          />
          {query && (
            <button
              type="button"
              className="palette-clear"
              onClick={() => {
                setQuery('')
                inputRef.current?.focus()
              }}
              aria-label="清空搜索词"
            >
              <X size={15} />
            </button>
          )}
          <kbd className="kbd-key">ESC</kbd>
        </div>

        <div className="palette-list" role="listbox" aria-label="工具候选列表">
          {items.length === 0 ? (
            <div className="palette-empty">
              <p>未找到与“{query.trim()}”匹配的工具</p>
              <span>试试输入英文缩写、中文名称或功能关键词</span>
            </div>
          ) : (
            items.map((item, index) => {
              const showGroupHeader = index === 0 || items[index - 1].group !== item.group
              const isSelected = index === safeIndex
              const isCurrent = item.id === activeView

              return (
                <div key={`${item.group}:${item.id}`}>
                  {showGroupHeader && (
                    <div className="palette-group-label" aria-hidden="true">
                      {groupLabels[item.group]}
                    </div>
                  )}
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className="palette-item"
                    data-selected={isSelected || undefined}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => selectItem(item)}
                  >
                    <span
                      className="palette-item-icon"
                      data-category={item.kind === 'tool' ? item.tool.category : 'home'}
                      aria-hidden="true"
                    >
                      {item.kind === 'home' ? <Home size={16} /> : <item.tool.icon size={16} />}
                    </span>
                    <span className="palette-item-text">
                      <strong>
                        {item.kind === 'home' ? item.label : item.tool.label}
                        {item.kind === 'tool' && pinnedSet.has(item.tool.id) && (
                          <Star size={12} className="palette-pin-mark" fill="currentColor" aria-hidden="true" />
                        )}
                      </strong>
                      <small>{item.kind === 'home' ? item.description : item.tool.description}</small>
                    </span>
                    <span className="palette-item-right">
                      {isCurrent ? (
                        <span className="palette-current-tag">当前</span>
                      ) : item.kind === 'tool' ? (
                        <span className="palette-category-tag">{getCategoryLabel(item.tool.category)}</span>
                      ) : null}
                      {isSelected && <CornerDownLeft size={14} className="palette-enter-icon" aria-hidden="true" />}
                    </span>
                  </button>
                </div>
              )
            })
          )}
        </div>

        <div className="palette-footer" aria-hidden="true">
          <span><kbd className="kbd-key">↑</kbd><kbd className="kbd-key">↓</kbd> 选择</span>
          <span><kbd className="kbd-key">↵</kbd> 打开</span>
          <span><kbd className="kbd-key">ESC</kbd> 关闭</span>
        </div>
      </div>
    </div>
  )
}
