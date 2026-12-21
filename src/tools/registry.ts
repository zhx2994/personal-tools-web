import {
  Braces,
  CalendarClock,
  Clock3,
  Code2,
  GitCompareArrows,
  Hash,
  KeyRound,
  Link2,
  ListTree,
  ShieldCheck,
  TextQuote,
  type LucideIcon,
} from 'lucide-react'
import type { ComponentType } from 'react'
import type { ToolId } from '../state/hashTool'
import { Base64Tool } from './base64/Base64Tool'
import { CronTool } from './cron/CronTool'
import { DiffTool } from './diff/DiffTool'
import { EscapeTool } from './escape/EscapeTool'
import { HashTool } from './hash/HashTool'
import { JsonTool } from './json/JsonTool'
import { JwtTool } from './jwt/JwtTool'
import { TimestampTool } from './timestamp/TimestampTool'
import { UrlTool } from './url/UrlTool'
import { UrlParamsTool } from './urlParams/UrlParamsTool'
import { UuidTool } from './uuid/UuidTool'

export const TOOL_CATEGORIES = [
  { id: 'data', label: '数据格式' },
  { id: 'encoding', label: '编码转换' },
  { id: 'security', label: '安全摘要' },
  { id: 'text', label: '文本处理' },
  { id: 'time', label: '时间日期' },
  { id: 'generator', label: '生成工具' },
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
    description: '按 UTF-8 编解码中文与 Emoji，遵循标准 Base64。',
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
    id: 'escape',
    label: '字符串转义 / Unicode',
    description: '反转义日志引号与换行符，支持 Unicode 与中文互转。',
    category: 'encoding',
    keywords: ['escape', 'unescape', 'unicode', 'string', 'log', '转义', '反转义', '中文', '日志'],
    icon: Code2,
    component: EscapeTool,
  },
  {
    id: 'jwt',
    label: 'JWT 解析',
    description: '本地解码 Header、Payload 与过期状态，不上传令牌。',
    category: 'security',
    keywords: ['jwt', 'token', 'bearer', 'auth', 'header', 'payload', '解析', '令牌', '鉴权'],
    icon: ShieldCheck,
    component: JwtTool,
  },
  {
    id: 'hash',
    label: '哈希 & HMAC',
    description: '本地计算 MD5/SHA 摘要，支持 HMAC 与文件校验。',
    category: 'security',
    keywords: ['hash', 'md5', 'sha1', 'sha256', 'sha512', 'hmac', 'checksum', '哈希', '摘要', '校验'],
    icon: Hash,
    component: HashTool,
  },
  {
    id: 'diff',
    label: '文本对比',
    description: '本地逐行对比两段文本或 JSON 差异，支持导出 Diff。',
    category: 'text',
    keywords: ['diff', 'compare', 'patch', 'text', 'json', '对比', '差异', '比对'],
    icon: GitCompareArrows,
    component: DiffTool,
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
  {
    id: 'cron',
    label: 'Cron 表达式',
    description: '解析 5/6 段 Cron 为中文说明，预览未来 10 次触发。',
    category: 'time',
    keywords: ['cron', 'crontab', 'schedule', 'quartz', 'timer', '定时', '计划任务', '表达式'],
    icon: CalendarClock,
    component: CronTool,
  },
  {
    id: 'uuid',
    label: 'UUID & 随机密钥',
    description: '本地安全生成 UUID v4/v7、强密码与 API Secret。',
    category: 'generator',
    keywords: ['uuid', 'guid', 'uuidv4', 'uuidv7', 'password', 'secret', 'key', 'token', '密码', '密钥', '随机'],
    icon: KeyRound,
    component: UuidTool,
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
