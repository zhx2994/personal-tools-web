import { describe, expect, it } from 'vitest'
import { computeLineDiff, filterChangesOnly } from './diffTransform'

describe('diffTransform', () => {
  it('detects added, removed, and unchanged lines accurately', () => {
    const diff = computeLineDiff('a\nb\nc', 'a\nb2\nc\nd')
    expect(diff.stats).toEqual({ added: 2, removed: 1, unchanged: 2 })
    expect(diff.unifiedText).toContain('-b')
    expect(diff.unifiedText).toContain('+b2')
    expect(diff.unifiedText).toContain('+d')
  })

  it('supports ignoring trailing whitespace and letter case', () => {
    const diff = computeLineDiff('Hello   \nWorld', 'hello\nworld', {
      ignoreTrailingSpace: true,
      ignoreCase: true,
    })
    expect(diff.stats).toEqual({ added: 0, removed: 0, unchanged: 2 })
  })

  it('collapses long unchanged sections when filtering changes only', () => {
    const oldLines = Array.from({ length: 12 }, (_, i) => `line-${i + 1}`).join('\n')
    const newLines = Array.from({ length: 12 }, (_, i) => (i === 10 ? 'line-11-changed' : `line-${i + 1}`)).join('\n')
    const diff = computeLineDiff(oldLines, newLines)
    const filtered = filterChangesOnly(diff.lines, 1)
    expect(filtered[0]).toEqual({ type: 'separator', skippedCount: 9 })
  })
})
