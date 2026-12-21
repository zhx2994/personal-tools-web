import { ArrowUpRight, Clock3, Search, Star, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ToolId } from '../state/hashTool'
import { hasDraft } from '../state/storage'
import {
  getCategoryLabel,
  getToolById,
  matchesToolQuery,
  TOOL_CATEGORIES,
  tools,
  type ToolCategoryId,
  type ToolDefinition,
} from '../tools/registry'

type CategoryFilter = 'all' | 'pinned' | ToolCategoryId

interface HomeViewProps {
  pinnedTools: ToolId[]
  recentTools: ToolId[]
  storageVersion: number
  onOpenTool: (tool: ToolId) => void
  onTogglePin: (tool: ToolId) => void
}

export function HomeView({
  pinnedTools,
  recentTools,
  storageVersion,
  onOpenTool,
  onTogglePin,
}: HomeViewProps) {
  const [query, setQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all')
  const searchInputRef = useRef<HTMLInputElement>(null)
  const pinnedSet = useMemo(() => new Set(pinnedTools), [pinnedTools])

  const draftSet = useMemo(() => {
    void storageVersion
    return new Set(tools.filter((tool) => hasDraft(tool.id)).map((tool) => tool.id))
  }, [storageVersion])

  useEffect(() => {
    if (selectedCategory === 'pinned' && pinnedTools.length === 0) {
      setSelectedCategory('all')
    }
  }, [pinnedTools.length, selectedCategory])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)
      ) {
        return
      }
      event.preventDefault()
      searchInputRef.current?.focus()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const categoryCounts = useMemo(() => {
    const counts = new Map<ToolCategoryId, number>()
    for (const category of TOOL_CATEGORIES) counts.set(category.id, 0)
    for (const tool of tools) {
      counts.set(tool.category, (counts.get(tool.category) ?? 0) + 1)
    }
    return counts
  }, [])

  const trimmedQuery = query.trim()

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      if (selectedCategory === 'pinned' && !pinnedSet.has(tool.id)) return false
      if (selectedCategory !== 'all' && selectedCategory !== 'pinned' && tool.category !== selectedCategory) {
        return false
      }
      return matchesToolQuery(tool, trimmedQuery)
    })
  }, [pinnedSet, selectedCategory, trimmedQuery])

  const showSplitPinnedView = selectedCategory === 'all' && !trimmedQuery && pinnedTools.length > 0
  const pinnedDefinitions = useMemo(
    () => pinnedTools.map((id) => getToolById(id)),
    [pinnedTools],
  )
  const unpinnedDefinitions = useMemo(
    () => tools.filter((tool) => !pinnedSet.has(tool.id)),
    [pinnedSet],
  )
  const recentDefinitions = useMemo(
    () => recentTools.map((id) => getToolById(id)),
    [recentTools],
  )

  const renderCard = (tool: ToolDefinition) => {
    const Icon = tool.icon
    const isPinned = pinnedSet.has(tool.id)
    const toolHasDraft = draftSet.has(tool.id)

    return (
      <article className="tool-card" key={tool.id} data-pinned={isPinned || undefined}>
        <button
          type="button"
          className="tool-card-trigger"
          aria-label={`打开 ${tool.label}`}
          onClick={() => onOpenTool(tool.id)}
        >
          <div className="tool-card-top">
            <span className="tool-card-icon" data-category={tool.category} aria-hidden="true">
              <Icon size={18} strokeWidth={1.75} />
            </span>
          </div>
          <div className="tool-card-body">
            <h2>{tool.label}</h2>
            <p>{tool.description}</p>
          </div>
          <div className="tool-card-footer">
            <span className="tool-card-category">{getCategoryLabel(tool.category)}</span>
            <span className="tool-card-meta">
              {toolHasDraft && <span className="draft-indicator">草稿</span>}
              <ArrowUpRight size={15} className="tool-card-arrow" aria-hidden="true" />
            </span>
          </div>
        </button>
        <button
          type="button"
          className="tool-pin-button"
          aria-label={isPinned ? `取消收藏 ${tool.label}` : `收藏 ${tool.label}`}
          aria-pressed={isPinned}
          title={isPinned ? '取消收藏' : '收藏到顶部'}
          onClick={() => onTogglePin(tool.id)}
        >
          <Star size={15} fill={isPinned ? 'currentColor' : 'none'} />
        </button>
      </article>
    )
  }

  return (
    <section className="home-page">
      <header className="home-header">
        <div className="home-intro">
          <p className="mono-eyebrow">LOCAL WORKSPACE · {tools.length} TOOLS</p>
          <h1>个人工具箱</h1>
          <p className="home-subtitle">按分类浏览、收藏常用工具，或用关键词快速直达。</p>
        </div>
        <div className="home-search-wrap">
          <Search size={16} className="home-search-icon" aria-hidden="true" />
          <input
            ref={searchInputRef}
            type="search"
            className="home-search-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                if (query) setQuery('')
                else searchInputRef.current?.blur()
              }
            }}
            placeholder="搜索工具名称、用途或关键词…"
            aria-label="筛选工具"
          />
          {query ? (
            <button
              type="button"
              className="home-search-clear"
              onClick={() => {
                setQuery('')
                searchInputRef.current?.focus()
              }}
              aria-label="清空搜索"
            >
              <X size={15} />
            </button>
          ) : (
            <kbd className="kbd-key home-search-kbd" aria-hidden="true">/</kbd>
          )}
        </div>
      </header>

      <div className="category-bar" role="group" aria-label="工具分类筛选">
        <button
          type="button"
          className="category-tab"
          data-active={selectedCategory === 'all' || undefined}
          aria-pressed={selectedCategory === 'all'}
          onClick={() => setSelectedCategory('all')}
        >
          <span>全部</span>
          <span className="category-count">{tools.length}</span>
        </button>
        {pinnedTools.length > 0 && (
          <button
            type="button"
            className="category-tab"
            data-active={selectedCategory === 'pinned' || undefined}
            aria-pressed={selectedCategory === 'pinned'}
            onClick={() => setSelectedCategory('pinned')}
          >
            <Star size={13} aria-hidden="true" />
            <span>已收藏</span>
            <span className="category-count">{pinnedTools.length}</span>
          </button>
        )}
        {TOOL_CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            className="category-tab"
            data-active={selectedCategory === category.id || undefined}
            aria-pressed={selectedCategory === category.id}
            onClick={() => setSelectedCategory(category.id)}
          >
            <span>{category.label}</span>
            <span className="category-count">{categoryCounts.get(category.id) ?? 0}</span>
          </button>
        ))}
      </div>

      {!trimmedQuery && selectedCategory === 'all' && recentDefinitions.length > 0 && (
        <div className="recent-strip" aria-label="最近使用">
          <span className="recent-strip-label">
            <Clock3 size={13} aria-hidden="true" />
            最近使用
          </span>
          <div className="recent-chips">
            {recentDefinitions.map((tool) => {
              const Icon = tool.icon
              return (
                <button
                  key={tool.id}
                  type="button"
                  className="recent-chip"
                  onClick={() => onOpenTool(tool.id)}
                >
                  <Icon size={14} aria-hidden="true" />
                  <span>{tool.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {showSplitPinnedView ? (
        <div className="tool-sections">
          <section className="tool-section" aria-label="已收藏工具">
            <div className="section-heading">
              <span className="mono-eyebrow">已收藏 · {pinnedDefinitions.length}</span>
            </div>
            <div className="tool-grid">{pinnedDefinitions.map(renderCard)}</div>
          </section>
          {unpinnedDefinitions.length > 0 && (
            <section className="tool-section" aria-label="全部工具">
              <div className="section-heading">
                <span className="mono-eyebrow">其他工具 · {unpinnedDefinitions.length}</span>
              </div>
              <div className="tool-grid">{unpinnedDefinitions.map(renderCard)}</div>
            </section>
          )}
        </div>
      ) : filteredTools.length > 0 ? (
        <div className="tool-sections">
          {trimmedQuery && (
            <div className="section-heading">
              <span className="mono-eyebrow">匹配结果 · {filteredTools.length}</span>
            </div>
          )}
          <div className="tool-grid">{filteredTools.map(renderCard)}</div>
        </div>
      ) : (
        <div className="empty-state-card" role="status">
          <p className="empty-state-title">未找到匹配的工具</p>
          <p className="empty-state-desc">
            当前筛选条件下没有与“{trimmedQuery}”匹配的工具，可以尝试清空关键词或切换分类。
          </p>
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setQuery('')
              setSelectedCategory('all')
            }}
          >
            重置筛选
          </button>
        </div>
      )}
    </section>
  )
}
