import { failure, success, type TransformResult } from '../../domain/result'

export type TimestampUnit = 'auto' | 'seconds' | 'milliseconds'
export type TimeZoneMode = 'local' | 'utc'

export interface TimestampResult {
  seconds: number
  milliseconds: number
  iso: string
}

function fromMilliseconds(milliseconds: number): TransformResult<TimestampResult> {
  const date = new Date(milliseconds)
  if (!Number.isFinite(milliseconds) || Number.isNaN(date.getTime())) {
    return failure({ code: 'out-of-range', message: '时间超出浏览器可表示的日期范围。' })
  }
  return success({
    seconds: Math.trunc(milliseconds / 1000),
    milliseconds,
    iso: date.toISOString(),
  })
}

export function timestampToDate(input: string, unit: TimestampUnit): TransformResult<TimestampResult> {
  const normalized = input.trim()
  if (!/^-?\d+$/.test(normalized)) {
    return failure({ code: 'invalid-timestamp', message: '请输入整数时间戳。' })
  }

  let resolvedUnit = unit
  if (unit === 'auto') {
    const digits = normalized.replace('-', '').length
    if (digits === 10) resolvedUnit = 'seconds'
    else if (digits === 13) resolvedUnit = 'milliseconds'
    else {
      return failure({ code: 'ambiguous-unit', message: '无法自动判断单位，请选择秒或毫秒。' })
    }
  }

  const value = Number(normalized)
  if (!Number.isSafeInteger(value)) {
    return failure({ code: 'unsafe-timestamp', message: '时间戳过大，无法安全转换。' })
  }
  return fromMilliseconds(resolvedUnit === 'seconds' ? value * 1000 : value)
}

const DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/

export function dateTimeToTimestamp(
  input: string,
  zone: TimeZoneMode,
): TransformResult<TimestampResult> {
  const match = input.match(DATE_TIME)
  if (!match) {
    return failure({ code: 'invalid-date-time', message: '请输入完整日期和时间。' })
  }

  const [, yearText, monthText, dayText, hourText, minuteText, secondText = '0'] = match
  const parts = [yearText, monthText, dayText, hourText, minuteText, secondText].map(Number)
  const [year, month, day, hour, minute, second] = parts
  const milliseconds =
    zone === 'utc'
      ? Date.UTC(year, month - 1, day, hour, minute, second)
      : new Date(year, month - 1, day, hour, minute, second).getTime()
  const date = new Date(milliseconds)

  const roundTrip =
    zone === 'utc'
      ? [
          date.getUTCFullYear(),
          date.getUTCMonth() + 1,
          date.getUTCDate(),
          date.getUTCHours(),
          date.getUTCMinutes(),
          date.getUTCSeconds(),
        ]
      : [
          date.getFullYear(),
          date.getMonth() + 1,
          date.getDate(),
          date.getHours(),
          date.getMinutes(),
          date.getSeconds(),
        ]

  if (roundTrip.some((value, index) => value !== parts[index])) {
    return failure({ code: 'invalid-date-time', message: '日期或时间不存在。' })
  }

  return fromMilliseconds(milliseconds)
}

export function formatForZone(iso: string, zone: TimeZoneMode) {
  const date = new Date(iso)
  if (zone === 'utc') return date.toISOString().replace('T', ' ').replace('.000Z', ' UTC')
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZoneName: 'short',
  }).format(date)
}

export function describeTimeZone(iso: string, zone: TimeZoneMode) {
  if (zone === 'utc') return 'UTC'
  const date = new Date(iso)
  const offsetMinutes = -date.getTimezoneOffset()
  const sign = offsetMinutes >= 0 ? '+' : '-'
  const absoluteMinutes = Math.abs(offsetMinutes)
  const hours = String(Math.floor(absoluteMinutes / 60)).padStart(2, '0')
  const minutes = String(absoluteMinutes % 60).padStart(2, '0')
  const name = Intl.DateTimeFormat().resolvedOptions().timeZone
  return `本地（${name}，UTC${sign}${hours}:${minutes}）`
}
