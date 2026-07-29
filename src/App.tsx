import { AppShell } from './components/AppShell'
import { useHashTool } from './state/hashTool'
import { clearPersonalToolsData } from './state/storage'
import { Base64Tool } from './tools/base64/Base64Tool'
import { JsonTool } from './tools/json/JsonTool'
import { TimestampTool } from './tools/timestamp/TimestampTool'
import { UrlTool } from './tools/url/UrlTool'

const toolViews = {
  json: JsonTool,
  base64: Base64Tool,
  url: UrlTool,
  timestamp: TimestampTool,
}

export function App() {
  const [activeTool, setActiveTool] = useHashTool()
  const ActiveTool = toolViews[activeTool]
  const clearData = () => {
    clearPersonalToolsData()
    location.reload()
  }

  return (
    <AppShell activeTool={activeTool} onToolChange={setActiveTool} onClearLocalData={clearData}>
      <ActiveTool />
    </AppShell>
  )
}
