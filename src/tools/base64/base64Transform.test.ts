import { describe, expect, it } from 'vitest'
import { decodeBase64Text, encodeBase64Text } from './base64Transform'

describe('Base64 transforms', () => {
  it('round-trips Chinese and emoji as UTF-8', () => {
    const encoded = encodeBase64Text('你好，工具箱 🧰')
    expect(encoded.ok).toBe(true)
    if (encoded.ok) {
      expect(decodeBase64Text(encoded.value)).toEqual({ ok: true, value: '你好，工具箱 🧰' })
    }
  })

  it('accepts an empty string', () => {
    expect(encodeBase64Text('')).toEqual({ ok: true, value: '' })
    expect(decodeBase64Text('')).toEqual({ ok: true, value: '' })
  })

  it('rejects invalid characters and padding', () => {
    const result = decodeBase64Text('not base64===')
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error.code).toBe('invalid-base64')
  })

  it('rejects decoded bytes that are not valid UTF-8', () => {
    const result = decodeBase64Text('/w==')
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error.code).toBe('invalid-base64')
  })
})
