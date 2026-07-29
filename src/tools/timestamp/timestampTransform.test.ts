import { describe, expect, it } from 'vitest'
import { dateTimeToTimestamp, timestampToDate } from './timestampTransform'

describe('timestamp transforms', () => {
  it('auto-detects a 10-digit seconds timestamp', () => {
    const result = timestampToDate('1704067200', 'auto')
    expect(result).toEqual({
      ok: true,
      value: {
        seconds: 1704067200,
        milliseconds: 1704067200000,
        iso: '2024-01-01T00:00:00.000Z',
      },
    })
  })

  it('auto-detects a 13-digit milliseconds timestamp', () => {
    const result = timestampToDate('1704067200000', 'auto')
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.value.seconds).toBe(1704067200)
  })

  it('requires a unit for an ambiguous timestamp', () => {
    const result = timestampToDate('12345', 'auto')
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error.code).toBe('ambiguous-unit')
  })

  it('converts an explicit UTC date-time', () => {
    expect(dateTimeToTimestamp('2024-01-01T00:00:00', 'utc')).toEqual({
      ok: true,
      value: {
        seconds: 1704067200,
        milliseconds: 1704067200000,
        iso: '2024-01-01T00:00:00.000Z',
      },
    })
  })

  it('rejects impossible calendar values', () => {
    const result = dateTimeToTimestamp('2024-02-31T10:00:00', 'utc')
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error.code).toBe('invalid-date-time')
  })
})
