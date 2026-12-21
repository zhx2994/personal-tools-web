export interface DiffOptions {
  ignoreTrailingSpace?: boolean
  ignoreCase?: boolean
}

export interface DiffLine {
  type: 'unchanged' | 'added' | 'removed'
  oldLine: number | null
  newLine: number | null
  content: string
}

export interface DiffSeparator {
  type: 'separator'
  skippedCount: number
}

export type DisplayDiffItem = DiffLine | DiffSeparator

export interface DiffResult {
  lines: DiffLine[]
  stats: {
    added: number
    removed: number
    unchanged: number
  }
  unifiedText: string
}

function splitLines(text: string): string[] {
  if (text === '') return []
  return text.replace(/\r\n/g, '\n').split('\n')
}

function normalizeForCompare(line: string, options: DiffOptions): string {
  let result = line
  if (options.ignoreTrailingSpace) result = result.replace(/[ \t]+$/g, '')
  if (options.ignoreCase) result = result.toLowerCase()
  return result
}

const MAX_LCS_CELLS = 2_500_000

export function computeLineDiff(
  original: string,
  modified: string,
  options: DiffOptions = {},
): DiffResult {
  const oldRaw = splitLines(original)
  const newRaw = splitLines(modified)
  const oldNorm = oldRaw.map((line) => normalizeForCompare(line, options))
  const newNorm = newRaw.map((line) => normalizeForCompare(line, options))

  // Trim identical prefix & suffix for fast O(N) performance on large similar files
  let prefix = 0
  while (
    prefix < oldNorm.length &&
    prefix < newNorm.length &&
    oldNorm[prefix] === newNorm[prefix]
  ) {
    prefix += 1
  }

  let suffix = 0
  while (
    suffix < oldNorm.length - prefix &&
    suffix < newNorm.length - prefix &&
    oldNorm[oldNorm.length - 1 - suffix] === newNorm[newNorm.length - 1 - suffix]
  ) {
    suffix += 1
  }

  const lines: DiffLine[] = []
  for (let i = 0; i < prefix; i += 1) {
    lines.push({ type: 'unchanged', oldLine: i + 1, newLine: i + 1, content: newRaw[i] })
  }

  const midOldLen = oldNorm.length - prefix - suffix
  const midNewLen = newNorm.length - prefix - suffix

  if (midOldLen === 0) {
    for (let j = 0; j < midNewLen; j += 1) {
      lines.push({
        type: 'added',
        oldLine: null,
        newLine: prefix + j + 1,
        content: newRaw[prefix + j],
      })
    }
  } else if (midNewLen === 0) {
    for (let i = 0; i < midOldLen; i += 1) {
      lines.push({
        type: 'removed',
        oldLine: prefix + i + 1,
        newLine: null,
        content: oldRaw[prefix + i],
      })
    }
  } else if (midOldLen * midNewLen <= MAX_LCS_CELLS) {
    const width = midNewLen + 1
    const dp = new Uint32Array((midOldLen + 1) * width)

    for (let i = midOldLen - 1; i >= 0; i -= 1) {
      const rowOffset = i * width
      const nextRowOffset = (i + 1) * width
      for (let j = midNewLen - 1; j >= 0; j -= 1) {
        if (oldNorm[prefix + i] === newNorm[prefix + j]) {
          dp[rowOffset + j] = dp[nextRowOffset + j + 1] + 1
        } else {
          const down = dp[nextRowOffset + j]
          const right = dp[rowOffset + j + 1]
          dp[rowOffset + j] = down >= right ? down : right
        }
      }
    }

    let i = 0
    let j = 0
    while (i < midOldLen && j < midNewLen) {
      if (oldNorm[prefix + i] === newNorm[prefix + j]) {
        lines.push({
          type: 'unchanged',
          oldLine: prefix + i + 1,
          newLine: prefix + j + 1,
          content: newRaw[prefix + j],
        })
        i += 1
        j += 1
      } else if (dp[(i + 1) * width + j] >= dp[i * width + (j + 1)]) {
        lines.push({
          type: 'removed',
          oldLine: prefix + i + 1,
          newLine: null,
          content: oldRaw[prefix + i],
        })
        i += 1
      } else {
        lines.push({
          type: 'added',
          oldLine: null,
          newLine: prefix + j + 1,
          content: newRaw[prefix + j],
        })
        j += 1
      }
    }
    while (i < midOldLen) {
      lines.push({
        type: 'removed',
        oldLine: prefix + i + 1,
        newLine: null,
        content: oldRaw[prefix + i],
      })
      i += 1
    }
    while (j < midNewLen) {
      lines.push({
        type: 'added',
        oldLine: null,
        newLine: prefix + j + 1,
        content: newRaw[prefix + j],
      })
      j += 1
    }
  } else {
    // Graceful linear fallback for gigantic diffs
    for (let i = 0; i < midOldLen; i += 1) {
      lines.push({
        type: 'removed',
        oldLine: prefix + i + 1,
        newLine: null,
        content: oldRaw[prefix + i],
      })
    }
    for (let j = 0; j < midNewLen; j += 1) {
      lines.push({
        type: 'added',
        oldLine: null,
        newLine: prefix + j + 1,
        content: newRaw[prefix + j],
      })
    }
  }

  for (let k = 0; k < suffix; k += 1) {
    const oldIdx = oldRaw.length - suffix + k
    const newIdx = newRaw.length - suffix + k
    lines.push({
      type: 'unchanged',
      oldLine: oldIdx + 1,
      newLine: newIdx + 1,
      content: newRaw[newIdx],
    })
  }

  let added = 0
  let removed = 0
  let unchanged = 0
  for (const line of lines) {
    if (line.type === 'added') added += 1
    else if (line.type === 'removed') removed += 1
    else unchanged += 1
  }

  const unifiedBody = lines.map((line) => {
    const sign = line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '
    return `${sign}${line.content}`
  })
  const unifiedText =
    lines.length > 0 ? ['--- 原始文本', '+++ 对比文本', ...unifiedBody].join('\n') : ''

  return { lines, stats: { added, removed, unchanged }, unifiedText }
}

export function filterChangesOnly(lines: DiffLine[], contextRadius = 2): DisplayDiffItem[] {
  const keep = new Uint8Array(lines.length)
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].type !== 'unchanged') {
      const start = Math.max(0, i - contextRadius)
      const end = Math.min(lines.length - 1, i + contextRadius)
      for (let k = start; k <= end; k += 1) keep[k] = 1
    }
  }

  const items: DisplayDiffItem[] = []
  let skipped = 0
  for (let i = 0; i < lines.length; i += 1) {
    if (keep[i]) {
      if (skipped > 0) {
        items.push({ type: 'separator', skippedCount: skipped })
        skipped = 0
      }
      items.push(lines[i])
    } else {
      skipped += 1
    }
  }
  if (skipped > 0 && items.length > 0) {
    items.push({ type: 'separator', skippedCount: skipped })
  }
  return items
}
