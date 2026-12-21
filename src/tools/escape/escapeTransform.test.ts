import { describe, expect, it } from 'vitest'
import { escapeText, textToUnicode, unescapeText, unicodeToText } from './escapeTransform'

describe('escapeTransform', () => {
  it('escapes and unescapes JSON/log strings cleanly', () => {
    const raw = '{"msg":"第一行\n第二行\t\\"引用\\""}'
    const escaped = escapeText(raw)
    expect(escaped.ok).toBe(true)
    if (escaped.ok) {
      expect(escaped.value).toBe('{\\"msg\\":\\"第一行\\n第二行\\t\\\\\\"引用\\\\\\"\\"}')
      const restored = unescapeText(escaped.value)
      expect(restored).toEqual({ ok: true, value: raw })
    }
  })

  it('unescapes wrapped JSON string literals and unicode sequences', () => {
    expect(unescapeText('"{\\"ok\\":true,\\n\\"name\\":\\"\\u5de5\\u5177\\"}"')).toEqual({
      ok: true,
      value: '{"ok":true,\n"name":"工具"}',
    })
    expect(unescapeText('\\u{1F9F0}')).toEqual({ ok: true, value: '🧰' })
  })

  it('reports invalid trailing backslash or broken unicode escapes', () => {
    expect(unescapeText('abc\\').ok).toBe(false)
    expect(unescapeText('\\u12Z4').ok).toBe(false)
    expect(unicodeToText('\\u12').ok).toBe(false)
  })

  it('converts between Chinese/Emoji and Unicode escape sequences', () => {
    const encoded = textToUnicode('你好 OK 🧰')
    expect(encoded).toEqual({ ok: true, value: '\\u4f60\\u597d OK \\ud83e\\uddf0' })
    if (encoded.ok) {
      expect(unicodeToText(encoded.value)).toEqual({ ok: true, value: '你好 OK 🧰' })
    }
  })
})
