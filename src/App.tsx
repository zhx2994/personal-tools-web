import { useState } from 'react'
import { AppShell } from './components/AppShell'
import { ErrorBoundary } from './components/ErrorBoundary'
import { useHashTool } from './state/hashTool'
import { clearPersonalToolsData } from './state/storage'
import { Base64Tool } from './tools/base64/Base64Tool'
import { JsonTool } from './tools/json/JsonTool'
import { TimestampTool } from './tools/timestamp/TimestampTool'
import { UrlTool } from './tools/url/UrlTool'
import { UrlParamsTool } from './tools/urlParams/UrlParamsTool'

const toolViews = {
  json: JsonTool,
  base64: Base64Tool,
  url: UrlTool,
  'url-params': UrlParamsTool,
  timestamp: TimestampTool,
}

export function App() {
  const [activeTool, setActiveTool] = useHashTool()
  const [storageVersion, setStorageVersion] = useState(0)
  const ActiveTool = toolViews[activeTool]
  const clearData = () => {
    if (!window.confirm('清除五个工具在当前浏览器中的全部草稿？')) return
    clearPersonalToolsData()
    setStorageVersion((version) => version + 1)
  }

  return (
    <AppShell activeTool={activeTool} onToolChange={setActiveTool} onClearLocalData={clearData}>
      <ErrorBoundary resetKey={`${activeTool}:${storageVersion}`}>
        <ActiveTool key={`${activeTool}:${storageVersion}`} />
      </ErrorBoundary>
    </AppShell>
  )
}
