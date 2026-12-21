import { failure, success, type TransformResult } from '../../domain/result'

export type CronZone = 'local' | 'utc'

export interface CronFieldBreakdown {
  name: string
  raw: string
  meaning: string
}

export interface ParsedCron {
  mode: '5-field' | '6-field'
  normalized: string
  summary: string
  fields: CronFieldBreakdown[]
  nextRuns: (count: number, fromDate?: Date, zone?: CronZone) => Date[]
}

export interface CronPreset {
  label: string
  expression: string
}

export const CRON_PRESETS: CronPreset[] = [
  { label: '每 5 分钟', expression: '*/5 * * * *' },
  { label: '每小时整点', expression: '0 * * * *' },
  { label: '每天 02:00', expression: '0 2 * * *' },
  { label: '工作日 09:30', expression: '30 9 * * 1-5' },
  { label: '每周一 08:00', expression: '0 8 * * 1' },
  { label: '每月 1 号 00:00', expression: '0 0 1 * *' },
]

const SHORTCUTS: Record<string, string> = {
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
  '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@hourly': '0 * * * *',
}

const MONTH_NAMES: Record<string, number> = {
  JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6,
  JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12,
}

const DOW_NAMES: Record<string, number> = {
  SUN: 0, MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6,
}

const DOW_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

interface ParsedField {
  values: Set<number>
  isWildcard: boolean
  raw: string
}

function parseTokenValue(
  token: string,
  min: number,
  max: number,
  aliases?: Record<string, number>,
  isDow = false,
): number | null {
  const upper = token.toUpperCase()
  if (aliases && upper in aliases) return aliases[upper]
  if (!/^\d+$/.test(token)) return null
  const num = Number.parseInt(token, 10)
  if (isDow && num === 7) return 0
  if (num < min || num > max) return null
  return num
}

function parseField(
  raw: string,
  label: string,
  min: number,
  max: number,
  aliases?: Record<string, number>,
  isDow = false,
): TransformResult<ParsedField> {
  const trimmed = raw.trim()
  if (!trimmed) {
    return failure({ code: 'empty-field', message: `${label}字段不能为空。` })
  }

  const values = new Set<number>()
  const isWildcard = trimmed === '*' || trimmed === '?'
  if (isWildcard) {
    for (let v = min; v <= max; v += 1) values.add(isDow && v === 7 ? 0 : v)
    return success({ values, isWildcard: true, raw: trimmed })
  }

  for (const part of trimmed.split(',')) {
    const slashParts = part.split('/')
    if (slashParts.length > 2) {
      return failure({ code: 'invalid-step', message: `${label}字段语法错误：${part}` })
    }
    const [rangePart, stepPart] = slashParts
    let step = 1
    if (stepPart !== undefined) {
      if (!/^\d+$/.test(stepPart) || Number.parseInt(stepPart, 10) <= 0) {
        return failure({ code: 'invalid-step', message: `${label}字段步长必须为正整数：${part}` })
      }
      step = Number.parseInt(stepPart, 10)
    }

    if (rangePart === '*' || rangePart === '?') {
      for (let v = min; v <= max; v += step) {
        values.add(isDow && v === 7 ? 0 : v)
      }
      continue
    }

    if (rangePart.includes('-')) {
      const bounds = rangePart.split('-')
      if (bounds.length !== 2) {
        return failure({ code: 'invalid-range', message: `${label}字段范围语法错误：${part}` })
      }
      const start = parseTokenValue(bounds[0], min, max, aliases, isDow)
      const rawEnd = bounds[1].trim() === '7' && isDow ? 7 : parseTokenValue(bounds[1], min, max, aliases, isDow)
      if (start === null || rawEnd === null || start > rawEnd) {
        return failure({ code: 'invalid-range', message: `${label}字段范围无效（允许 ${min}–${max}）：${part}` })
      }
      for (let v = start; v <= rawEnd; v += step) {
        values.add(isDow && v === 7 ? 0 : v)
      }
      continue
    }

    const single = parseTokenValue(rangePart, min, max, aliases, isDow)
    if (single === null) {
      return failure({ code: 'invalid-value', message: `${label}字段值无效（允许 ${min}–${max}）：${part}` })
    }
    if (stepPart !== undefined) {
      for (let v = single; v <= max; v += step) {
        values.add(isDow && v === 7 ? 0 : v)
      }
    } else {
      values.add(single)
    }
  }

  if (values.size === 0) {
    return failure({ code: 'empty-set', message: `${label}字段未匹配任何有效值。` })
  }

  return success({ values, isWildcard: false, raw: trimmed })
}

function describeField(field: ParsedField, unit: string, isDow = false): string {
  if (field.isWildcard) return `每${unit}`
  const stepMatch = field.raw.match(/^\*\/(\d+)$/)
  if (stepMatch) return `每隔 ${stepMatch[1]} ${unit}`
  const sorted = Array.from(field.values).sort((a, b) => a - b)
  if (isDow) {
    if (field.raw === '1-5') return '周一至周五'
    if (field.raw === '0,6' || field.raw === '6,0') return '周末（周六、周日）'
    return sorted.map((d) => DOW_ZH[d]).join('、')
  }
  const rangeMatch = field.raw.match(/^(\d+)-(\d+)$/)
  if (rangeMatch) return `第 ${rangeMatch[1]} 至 ${rangeMatch[2]} ${unit}`
  if (sorted.length <= 6) return `第 ${sorted.join('、')} ${unit}`
  return `共 ${sorted.length} 个${unit}点（${field.raw}）`
}

function buildSummary(
  sec: ParsedField | null,
  min: ParsedField,
  hour: ParsedField,
  dom: ParsedField,
  month: ParsedField,
  dow: ParsedField,
): string {
  const parts: string[] = []
  if (!month.isWildcard) parts.push(`${describeField(month, '月')}`)
  if (!dom.isWildcard && !dow.isWildcard) {
    parts.push(`${describeField(dom, '日')} 或 ${describeField(dow, '天', true)}`)
  } else if (!dom.isWildcard) {
    parts.push(`每月${describeField(dom, '日')}`)
  } else if (!dow.isWildcard) {
    parts.push(describeField(dow, '天', true))
  } else if (month.isWildcard) {
    parts.push('每天')
  }

  const sortedH = Array.from(hour.values).sort((a, b) => a - b)
  const sortedM = Array.from(min.values).sort((a, b) => a - b)
  const pad = (v: number) => String(v).padStart(2, '0')

  if (sortedH.length === 1 && sortedM.length === 1 && (!sec || sec.values.size === 1)) {
    const timeStr = sec
      ? `${pad(sortedH[0])}:${pad(sortedM[0])}:${pad(Array.from(sec.values)[0])}`
      : `${pad(sortedH[0])}:${pad(sortedM[0])}`
    parts.push(timeStr)
  } else {
    if (!hour.isWildcard) parts.push(`${describeField(hour, '小时')}`)
    else if (min.raw.startsWith('*/')) parts.push('全天')
    else parts.push('每小时')

    parts.push(describeField(min, '分钟'))
    if (sec && !(sec.values.size === 1 && sec.values.has(0))) {
      parts.push(describeField(sec, '秒'))
    }
  }

  return `${parts.join(' ')} 执行`
}

export function parseCronExpression(input: string): TransformResult<ParsedCron> {
  const trimmed = input.trim().replace(/\s+/g, ' ')
  if (!trimmed) {
    return failure({ code: 'empty', message: '请输入 5 段（分 时 日 月 周）或 6 段（含秒）Cron 表达式。' })
  }

  const expanded = SHORTCUTS[trimmed.toLowerCase()] ?? trimmed
  const rawParts = expanded.split(' ')
  if (rawParts.length !== 5 && rawParts.length !== 6) {
    return failure({
      code: 'invalid-parts',
      message: `当前包含 ${rawParts.length} 段，Cron 表达式应为 5 段（分 时 日 月 周）或 6 段（秒 分 时 日 月 周）。`,
    })
  }

  const isSix = rawParts.length === 6
  const [secRaw, minRaw, hourRaw, domRaw, monthRaw, dowRaw] = isSix
    ? rawParts
    : ['0', rawParts[0], rawParts[1], rawParts[2], rawParts[3], rawParts[4]]

  const secRes = isSix ? parseField(secRaw, '秒', 0, 59) : success<ParsedField>({ values: new Set([0]), isWildcard: false, raw: '0' })
  if (!secRes.ok) return secRes
  const minRes = parseField(minRaw, '分钟', 0, 59)
  if (!minRes.ok) return minRes
  const hourRes = parseField(hourRaw, '小时', 0, 23)
  if (!hourRes.ok) return hourRes
  const domRes = parseField(domRaw, '日', 1, 31)
  if (!domRes.ok) return domRes
  const monthRes = parseField(monthRaw, '月', 1, 12, MONTH_NAMES)
  if (!monthRes.ok) return monthRes
  const dowRes = parseField(dowRaw, '周', 0, 6, DOW_NAMES, true)
  if (!dowRes.ok) return dowRes

  const sec = secRes.value
  const min = minRes.value
  const hour = hourRes.value
  const dom = domRes.value
  const month = monthRes.value
  const dow = dowRes.value

  const fields: CronFieldBreakdown[] = []
  if (isSix) fields.push({ name: '秒', raw: sec.raw, meaning: describeField(sec, '秒') })
  fields.push(
    { name: '分', raw: min.raw, meaning: describeField(min, '分钟') },
    { name: '时', raw: hour.raw, meaning: describeField(hour, '小时') },
    { name: '日', raw: dom.raw, meaning: describeField(dom, '日') },
    { name: '月', raw: month.raw, meaning: describeField(month, '月') },
    { name: '周', raw: dow.raw, meaning: describeField(dow, '天', true) },
  )

  const matchesDay = (dayOfMonth: number, dayOfWeek: number): boolean => {
    if (dom.isWildcard && dow.isWildcard) return true
    if (dom.isWildcard) return dow.values.has(dayOfWeek)
    if (dow.isWildcard) return dom.values.has(dayOfMonth)
    return dom.values.has(dayOfMonth) || dow.values.has(dayOfWeek)
  }

  const nextRuns = (count: number, fromDate = new Date(), zone: CronZone = 'local'): Date[] => {
    const results: Date[] = []
    const cursor = new Date(fromDate.getTime())
    cursor.setMilliseconds(0)
    cursor.setSeconds(cursor.getSeconds() + 1)

    const maxYear = (zone === 'utc' ? cursor.getUTCFullYear() : cursor.getFullYear()) + 8
    const getY = () => (zone === 'utc' ? cursor.getUTCFullYear() : cursor.getFullYear())
    const getMo = () => (zone === 'utc' ? cursor.getUTCMonth() + 1 : cursor.getMonth() + 1)
    const getD = () => (zone === 'utc' ? cursor.getUTCDate() : cursor.getDate())
    const getDow = () => (zone === 'utc' ? cursor.getUTCDay() : cursor.getDay())
    const getH = () => (zone === 'utc' ? cursor.getUTCHours() : cursor.getHours())
    const getMi = () => (zone === 'utc' ? cursor.getUTCMinutes() : cursor.getMinutes())
    const getS = () => (zone === 'utc' ? cursor.getUTCSeconds() : cursor.getSeconds())

    let guard = 0
    while (results.length < count && getY() <= maxYear && guard < 100_000) {
      guard += 1
      if (!month.values.has(getMo())) {
        if (zone === 'utc') cursor.setUTCMonth(cursor.getUTCMonth() + 1, 1)
        else cursor.setMonth(cursor.getMonth() + 1, 1)
        if (zone === 'utc') cursor.setUTCHours(0, 0, 0, 0)
        else cursor.setHours(0, 0, 0, 0)
        continue
      }
      if (!matchesDay(getD(), getDow())) {
        if (zone === 'utc') cursor.setUTCDate(cursor.getUTCDate() + 1)
        else cursor.setDate(cursor.getDate() + 1)
        if (zone === 'utc') cursor.setUTCHours(0, 0, 0, 0)
        else cursor.setHours(0, 0, 0, 0)
        continue
      }
      if (!hour.values.has(getH())) {
        if (zone === 'utc') cursor.setUTCHours(cursor.getUTCHours() + 1, 0, 0, 0)
        else cursor.setHours(cursor.getHours() + 1, 0, 0, 0)
        continue
      }
      if (!min.values.has(getMi())) {
        if (zone === 'utc') cursor.setUTCMinutes(cursor.getUTCMinutes() + 1, 0, 0)
        else cursor.setMinutes(cursor.getMinutes() + 1, 0, 0)
        continue
      }
      if (!sec.values.has(getS())) {
        if (zone === 'utc') cursor.setUTCSeconds(cursor.getUTCSeconds() + 1, 0)
        else cursor.setSeconds(cursor.getSeconds() + 1, 0)
        continue
      }

      results.push(new Date(cursor.getTime()))
      if (isSix) cursor.setTime(cursor.getTime() + 1000)
      else cursor.setTime(cursor.getTime() + 60_000)
    }

    return results
  }

  return success({
    mode: isSix ? '6-field' : '5-field',
    normalized: expanded,
    summary: buildSummary(isSix ? sec : null, min, hour, dom, month, dow),
    fields,
    nextRuns,
  })
}

export function formatCronDate(date: Date, zone: CronZone): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  if (zone === 'utc') {
    const y = date.getUTCFullYear()
    const mo = pad(date.getUTCMonth() + 1)
    const d = pad(date.getUTCDate())
    const h = pad(date.getUTCHours())
    const mi = pad(date.getUTCMinutes())
    const s = pad(date.getUTCSeconds())
    return `${y}-${mo}-${d} ${h}:${mi}:${s} UTC（${DOW_ZH[date.getUTCDay()]}）`
  }
  const y = date.getFullYear()
  const mo = pad(date.getMonth() + 1)
  const d = pad(date.getDate())
  const h = pad(date.getHours())
  const mi = pad(date.getMinutes())
  const s = pad(date.getSeconds())
  return `${y}-${mo}-${d} ${h}:${mi}:${s}（${DOW_ZH[date.getDay()]}）`
}
