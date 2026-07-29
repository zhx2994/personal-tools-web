import { describe, expect, it } from 'vitest'
import { formatJson, minifyJson, validateJson } from './jsonTransform'

describe('JSON transforms', () => {
  it('formats nested JSON with two spaces', () => {
    expect(formatJson('{"name":"工具","items":[1,2]}')).toEqual({
      ok: true,
      value: '{\n  "name": "工具",\n  "items": [\n    1,\n    2\n  ]\n}',
    })
  })

  it('minifies valid JSON', () => {
    expect(minifyJson('{ "ok": true, "emoji": "🧰" }')).toEqual({
      ok: true,
      value: '{"ok":true,"emoji":"🧰"}',
    })
  })

  it('validates without changing the source', () => {
    expect(validateJson(' [1, 2] ')).toEqual({ ok: true, value: 'JSON 有效' })
  })

  it('supports a top-level null value', () => {
    expect(formatJson('null')).toEqual({ ok: true, value: 'null' })
  })

  it('reports an actionable error while preserving the caller input', () => {
    const result = formatJson('{\n  "name":\n}')
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error.code).toBe('invalid-json')
      expect(result.error.message).toContain('JSON')
    }
  })

  it('reports line and column when the runtime provides an error position', () => {
    const result = formatJson('{\n  "ok": true,\n}')
    expect(result).toEqual({
      ok: false,
      error: {
        code: 'invalid-json',
        message: 'JSON 语法无效，请检查引号、逗号和括号。',
        line: 3,
        column: 1,
      },
    })
  })

  it('rejects empty input with a readable error', () => {
    expect(validateJson(' \n ')).toEqual({
      ok: false,
      error: {
        code: 'empty-json',
        message: '请输入 JSON 内容。',
      },
    })
  })
})
