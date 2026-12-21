import { useEffect, useState } from 'react'
import { AppShell } from './components/AppShell'
import { CommandPalette } from './components/CommandPalette'
import { ErrorBoundary } from './components/ErrorBoundary'
import { HomeView } from './components/HomeView'
import { useHashView } from './state/hashTool'
import { clearPersonalToolsData, usePinnedTools, useRecentTools } from './state/storage'
import { getToolById } from './tools/registry'

export function App() {
  const [activeView, setActiveView] = useHashView()
  const [storageVersion, setStorageVersion] = useState(0)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [pinnedTools, togglePin] = usePinnedTools(storageVersion)
  const recentTools = useRecentTools(activeView, storageVersion)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    window.scrollTo?.(0, 0)
    if (activeView === 'home') {
      document.title = '个人工具箱'
      return
    }
    const tool = getToolById(activeView)
    document.title = `${tool.label} · 个人工具箱`
  }, [activeView])

  const clearData = () => {
    if (!window.confirm('清除当前浏览器中保存的全部工具草稿、收藏和最近记录？')) return
    clearPersonalToolsData()
    setStorageVersion((version) => version + 1)
  }

  const currentTool = activeView === 'home' ? null : getToolById(activeView)
  const ActiveToolComponent = currentTool?.component ?? null

  return (
    <>
      <AppShell
        activeView={activeView}
        isCurrentToolPinned={currentTool ? pinnedTools.includes(currentTool.id) : false}
        onNavigate={setActiveView}
        onOpenPalette={() => setPaletteOpen(true)}
        onToggleCurrentPin={togglePin}
        onClearLocalData={clearData}
      >
        {ActiveToolComponent ? (
          <ErrorBoundary resetKey={`${activeView}:${storageVersion}`}>
            <ActiveToolComponent key={`${activeView}:${storageVersion}`} />
          </ErrorBoundary>
        ) : (
          <HomeView
            pinnedTools={pinnedTools}
            recentTools={recentTools}
            storageVersion={storageVersion}
            onOpenTool={setActiveView}
            onTogglePin={togglePin}
          />
        )}
      </AppShell>

      <CommandPalette
        open={paletteOpen}
        activeView={activeView}
        pinnedTools={pinnedTools}
        recentTools={recentTools}
        onClose={() => setPaletteOpen(false)}
        onSelectView={setActiveView}
      />
    </>
  )
}
