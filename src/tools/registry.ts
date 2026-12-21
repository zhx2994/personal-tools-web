import { Braces, Clock3, Link2, ListTree, TextQuote, type LucideIcon } from 'lucide-react'
import type { ComponentType } from 'react'
import type { ToolId } from '../state/hashTool'
import { Base64Tool } from './base64/Base64Tool'
import { JsonTool } from './json/JsonTool'
import { TimestampTool } from './timestamp/TimestampTool'
import { UrlTool } from './url/UrlTool'
import { UrlParamsTool } from './urlParams/UrlParamsTool'

export const TOOL_CATEGORIES = [
  { id: 'data', label: '数据格式' },
  { id: 'encoding', label: '编码转换' },
  { id: 'time', label: '时间日期' },
] as const

export type ToolCategoryId = (typeof TOOL_CATEGORIES)[number]['id']

export interface ToolDefinition {
  id: ToolId
  label: string
  description: string
  category: ToolCategoryId
  keywords: string[]
  icon: LucideIcon
  component: ComponentType
}

export const tools: ToolDefinition[] = [
  {
    id: 'json',
    label: 'JSON',
    description: '格式化、压缩与校验，保留原文并定位行列错误。',
    category: 'data',
    keywords: ['json', 'format', 'minify', 'validate', 'pretty', '格式化', '压缩', '校验', '美化'],
    icon: Braces,
    component: JsonTool,
  },
  {
    id: 'base64',
    label: 'Base64',
    description: '按 UTF-8 编解码中文与 Emoji，遵循标准 Base64 规则。',
    category: 'encoding',
    keywords: ['base64', 'encode', 'decode', 'utf8', '编码', '解码', '文本'],
    icon: TextQuote,
    component: Base64Tool,
  },
  {
    id: 'url',
    label: 'URL 组件',
    description: '对查询参数值或路径片段进行 URL 百分比编解码。',
    category: 'encoding',
    keywords: ['url', 'uri', 'encode', 'decode', 'percent', '组件', '链接', '编码', '解码'],
    icon: Link2,
    component: UrlTool,
  },
  {
    id: 'url-params',
    label: 'URL 参数 ↔ JSON',
    description: '查询字符串与 JSON 双向互转，保留重复键数组。',
    category: 'encoding',
    keywords: ['url', 'params', 'query', 'querystring', 'searchparams', 'json', '参数', '查询', '互转'],
    icon: ListTree,
    component: UrlParamsTool,
  },
  {
    id: 'timestamp',
    label: '时间戳',
    description: 'Unix 秒/毫秒时间戳与指定时区日期双向转换。',
    category: 'time',
    keywords: ['timestamp', 'unix', 'epoch', 'date', 'time', 'utc', '时间戳', '日期', '毫秒', '秒', '时区'],
    icon: Clock3,
    component: TimestampTool,
  },
]

const toolMap = new Map<ToolId, ToolDefinition>(tools.map((tool) => [tool.id, tool]))
const categoryLabelMap = new Map<ToolCategoryId, string>(
  TOOL_CATEGORIES.map((category) => [category.id, category.label]),
)

export function getToolById(id: ToolId): ToolDefinition {
  const found = toolMap.get(id)
  if (!found) throw new Error(`Unknown tool: ${id}`)
  return found
}

export function getCategoryLabel(category: ToolCategoryId): string {
  return categoryLabelMap.get(category) ?? category
}

export function matchesToolQuery(tool: ToolDefinition, rawQuery: string): boolean {
  const terms = rawQuery.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (terms.length === 0) return true
  const haystack = [
    tool.id,
    tool.label,
    tool.description,
    getCategoryLabel(tool.category),
    ...tool.keywords,
  ]
    .join(' ')
    .toLowerCase()
  return terms.every((term) => haystack.includes(term))
}
