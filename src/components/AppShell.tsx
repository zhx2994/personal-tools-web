import { ArrowLeft, Search, ShieldCheck, Star, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ActiveView, ToolId } from '../state/hashTool'
import { getToolById } from '../tools/registry'

interface AppShellProps {
  activeView: ActiveView
  isCurrentToolPinned?: boolean
  onNavigate: (view: ActiveView) => void
  onOpenPalette: () => void
  onToggleCurrentPin?: (tool: ToolId) => void
  onClearLocalData: () => void
  children: ReactNode
}

function BrandGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 64 64" aria-hidden="true">
      <path
        d="M26 15h-5c-4 0-7 3-7 7v4c0 3-2 5-5 5 3 0 5 2 5 5v4c0 4 3 7 7 7h5M38 15h5c4 0 7 3 7 7v4c0 3 2 5 5 5-3 0-5 2-5 5v4c0 4-3 7-7 7h-5"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="5.5"
      />
    </svg>
  )
}

export function AppShell({
  activeView,
  isCurrentToolPinned = false,
  onNavigate,
  onOpenPalette,
  onToggleCurrentPin,
  onClearLocalData,
  children,
}: AppShellProps) {
  const currentTool = activeView === 'home' ? null : getToolById(activeView)

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-left">
            {currentTool ? (
              <nav className="breadcrumb" aria-label="页面导航">
                <button
                  type="button"
                  className="brand-button"
                  aria-label="返回全部工具"
                  onClick={() => onNavigate('home')}
                >
                  <span className="brand-mark" aria-hidden="true">
                    <BrandGlyph />
                  </span>
                  <span className="brand-back-icon" aria-hidden="true">
                    <ArrowLeft size={16} />
                  </span>
                  <span className="brand-title">个人工具箱</span>
                </button>
                <span className="breadcrumb-sep" aria-hidden="true">/</span>
                <span className="breadcrumb-current">{currentTool.label}</span>
              </nav>
            ) : (
              <button
                type="button"
                className="brand-button"
                aria-label="个人工具箱首页"
                onClick={() => onNavigate('home')}
              >
                <span className="brand-mark" aria-hidden="true">
                  <BrandGlyph />
                </span>
                <span className="brand-title brand-title-home">个人工具箱</span>
              </button>
            )}
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="palette-trigger"
              onClick={onOpenPalette}
              aria-label="快速切换工具"
            >
              <Search size={15} aria-hidden="true" />
              <span className="palette-trigger-text">切换工具…</span>
              <kbd className="kbd-key palette-trigger-kbd" aria-hidden="true">⌘K</kbd>
            </button>

            {currentTool && onToggleCurrentPin && (
              <button
                type="button"
                className="topbar-icon-button"
                data-pinned={isCurrentToolPinned || undefined}
                aria-label={isCurrentToolPinned ? `取消收藏 ${currentTool.label}` : `收藏 ${currentTool.label}`}
                aria-pressed={isCurrentToolPinned}
                title={isCurrentToolPinned ? '取消收藏' : '收藏到首页'}
                onClick={() => onToggleCurrentPin(currentTool.id)}
              >
                <Star size={16} fill={isCurrentToolPinned ? 'currentColor' : 'none'} />
              </button>
            )}

            <span className="privacy-pill" title="所有处理均在当前浏览器中完成">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>本地运行</span>
            </span>

            <button
              type="button"
              className="topbar-icon-button topbar-danger-button"
              onClick={onClearLocalData}
              aria-label="清除本地数据"
              title="清除本地数据"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="workspace" data-view={activeView === 'home' ? 'home' : 'tool'}>
        {children}
      </main>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <span>所有处理均在当前浏览器中完成 · 数据仅存本地</span>
          <span className="footer-shortcuts" aria-hidden="true">
            <kbd className="kbd-key">⌘K</kbd> 切换工具
          </span>
        </div>
      </footer>
    </div>
  )
}
