import { describe, expect, it } from 'vitest'
import { createSampleJwt, decodeJwt } from './jwtTransform'

describe('jwtTransform', () => {
  it('decodes sample JWT with Bearer prefix and evaluates expiry cleanly', () => {
    const fixedNow = Date.UTC(2026, 6, 1, 0, 0, 0)
    const token = createSampleJwt(fixedNow)

    const valid = decodeJwt(`Bearer ${token}`, fixedNow + 3600 * 1000)
    expect(valid.ok).toBe(true)
    if (valid.ok) {
      expect(valid.value.algorithm).toBe('HS256')
      expect(valid.value.payload.name).toBe('个人工具箱示例')
      expect(valid.value.expiry.status).toBe('valid')
      expect(valid.value.claims.some((c) => c.key === 'exp' && Boolean(c.formatted))).toBe(true)
    }

    const expired = decodeJwt(token, fixedNow + 8 * 86400 * 1000)
    expect(expired.ok).toBe(true)
    if (expired.ok) {
      expect(expired.value.expiry.status).toBe('expired')
    }
  })

  it('rejects malformed tokens with clear Chinese errors', () => {
    expect(decodeJwt('').ok).toBe(false)
    expect(decodeJwt('only.two').ok).toBe(false)
    expect(decodeJwt('!!!.abc.sig').ok).toBe(false)
  })
})
