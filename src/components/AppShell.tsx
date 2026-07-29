import { ShieldCheck, Trash2, Wrench } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ToolId } from '../state/hashTool'
import { tools } from '../tools/registry'

interface AppShellProps {
  activeTool: ToolId
  onToolChange: (tool: ToolId) => void
  onClearLocalData: () => void
  children: ReactNode
}

export function AppShell({ activeTool, onToolChange, onClearLocalData, children }: AppShellProps) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark"><Wrench size={18} /></span>
          <div><strong>个人工具箱</strong><span>LOCAL WORKSPACE</span></div>
        </div>
        <nav aria-label="工具导航">
          {tools.map(({ id, label, description, icon: Icon }) => (
            <button
              key={id}
              className="nav-item"
              data-active={activeTool === id}
              aria-current={activeTool === id ? 'page' : undefined}
              aria-label={`打开 ${label}`}
              onClick={() => onToolChange(id)}
            >
              <Icon size={18} />
              <span><strong>{label}</strong><small>{description}</small></span>
            </button>
          ))}
        </nav>
        <div className="privacy-note"><ShieldCheck size={16} /><span>所有处理均在当前浏览器中完成</span></div>
        <button className="clear-data" onClick={onClearLocalData}><Trash2 size={16} />清除本地数据</button>
      </aside>
      <header className="mobile-header">
        <div className="brand"><span className="brand-mark"><Wrench size={18} /></span><strong>个人工具箱</strong></div>
        <div className="mobile-actions">
          <label>
            <span className="sr-only">选择工具</span>
            <select value={activeTool} onChange={(event) => onToolChange(event.target.value as ToolId)}>
              {tools.map((tool) => <option key={tool.id} value={tool.id}>{tool.label}</option>)}
            </select>
          </label>
          <button
            className="mobile-clear-data"
            onClick={onClearLocalData}
            aria-label="清除本地数据"
            title="清除本地数据"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </header>
      <main className="workspace">{children}</main>
    </div>
  )
}
