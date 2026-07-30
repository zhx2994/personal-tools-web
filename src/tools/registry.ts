import { Braces, Clock3, ListTree, Link2, TextQuote, type LucideIcon } from 'lucide-react'
import type { ToolId } from '../state/hashTool'

export interface ToolDefinition {
  id: ToolId
  label: string
  description: string
  icon: LucideIcon
}

export const tools: ToolDefinition[] = [
  { id: 'json', label: 'JSON', description: '格式化、压缩与校验', icon: Braces },
  { id: 'base64', label: 'Base64', description: 'UTF-8 文本编解码', icon: TextQuote },
  { id: 'url', label: 'URL', description: 'URL 组件编解码', icon: Link2 },
  { id: 'url-params', label: 'URL 参数 ↔ JSON', description: '查询参数与 JSON 互转', icon: ListTree },
  { id: 'timestamp', label: '时间戳', description: '时间戳与日期互转', icon: Clock3 },
]
