import { AppShell } from './components/AppShell'
import { useHashTool } from './state/hashTool'
import { clearPersonalToolsData } from './state/storage'

export function App() {
  const [activeTool, setActiveTool] = useHashTool()
  const clearData = () => {
    clearPersonalToolsData()
    location.reload()
  }

  return (
    <AppShell activeTool={activeTool} onToolChange={setActiveTool} onClearLocalData={clearData}>
      <section className="empty-workspace">
        <p className="eyebrow">当前工具</p>
        <h1>个人工具箱</h1>
        <p>快捷、私密、专注的本地转换工作区</p>
      </section>
    </AppShell>
  )
}
