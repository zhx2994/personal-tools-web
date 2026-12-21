import { describe, expect, it } from 'vitest'
import { formatCronDate, parseCronExpression } from './cronTransform'

describe('cronTransform', () => {
  it('parses standard 5-field weekday expression and computes next runs in UTC', () => {
    const parsed = parseCronExpression('30 9 * * 1-5')
    expect(parsed.ok).toBe(true)
    if (parsed.ok) {
      expect(parsed.value.mode).toBe('5-field')
      expect(parsed.value.summary).toContain('周一至周五')
      // 2026-07-03 is Friday 09:00:00 UTC -> next 2 runs: Fri 09:30, Mon Jul 6 09:30
      const runs = parsed.value.nextRuns(2, new Date(Date.UTC(2026, 6, 3, 9, 0, 0)), 'utc')
      expect(runs).toHaveLength(2)
      expect(formatCronDate(runs[0], 'utc')).toBe('2026-07-03 09:30:00 UTC（周五）')
      expect(formatCronDate(runs[1], 'utc')).toBe('2026-07-06 09:30:00 UTC（周一）')
    }
  })

  it('supports 6-field expressions with seconds and @daily shortcut', () => {
    const six = parseCronExpression('*/20 * * * * *')
    expect(six.ok).toBe(true)
    if (six.ok) {
      expect(six.value.mode).toBe('6-field')
      const runs = six.value.nextRuns(3, new Date(Date.UTC(2026, 0, 1, 0, 0, 0)), 'utc')
      expect(runs.map((d) => d.getUTCSeconds())).toEqual([20, 40, 0])
    }

    const daily = parseCronExpression('@daily')
    expect(daily.ok).toBe(true)
    if (daily.ok) {
      expect(daily.value.normalized).toBe('0 0 * * *')
    }
  })

  it('handles leap-day schedule cleanly without hanging', () => {
    const leap = parseCronExpression('0 0 29 2 *')
    expect(leap.ok).toBe(true)
    if (leap.ok) {
      const runs = leap.value.nextRuns(1, new Date(Date.UTC(2026, 0, 1, 0, 0, 0)), 'utc')
      expect(runs).toHaveLength(1)
      expect(formatCronDate(runs[0], 'utc')).toBe('2028-02-29 00:00:00 UTC（周二）')
    }
  })

  it('returns clear Chinese errors for invalid cron expressions', () => {
    expect(parseCronExpression('').ok).toBe(false)
    expect(parseCronExpression('* * *').ok).toBe(false)
    expect(parseCronExpression('61 * * * *').ok).toBe(false)
    expect(parseCronExpression('* * * 13 *').ok).toBe(false)
  })
})
