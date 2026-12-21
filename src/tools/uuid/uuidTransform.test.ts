import { describe, expect, it } from 'vitest'
import { generatePassword, generateSecret, generateUuidV4, generateUuidV7 } from './uuidTransform'

describe('uuidTransform', () => {
  it('generates valid RFC 4122 UUID v4 with formatting options', () => {
    const standard = generateUuidV4()
    expect(standard).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)

    const compactUpper = generateUuidV4({ uppercase: true, noHyphens: true })
    expect(compactUpper).toMatch(/^[0-9A-F]{12}4[0-9A-F]{3}[89AB][0-9A-F]{15}$/)
  })

  it('generates time-ordered RFC 9562 UUID v7', () => {
    const earlier = generateUuidV7(1_700_000_000_000)
    const later = generateUuidV7(1_700_000_005_000)
    expect(earlier).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
    expect(later > earlier).toBe(true)
  })

  it('generates secure passwords meeting charset constraints and excludes ambiguous chars', () => {
    const result = generatePassword({
      length: 24,
      lowercase: true,
      uppercase: true,
      digits: true,
      symbols: true,
      excludeAmbiguous: true,
    })
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.value).toHaveLength(24)
      expect(result.value).not.toMatch(/[0O1lI]/)
      expect(result.value).toMatch(/[a-z]/)
      expect(result.value).toMatch(/[A-Z]/)
      expect(result.value).toMatch(/[0-9]/)
    }

    const empty = generatePassword({
      length: 16,
      lowercase: false,
      uppercase: false,
      digits: false,
      symbols: false,
      excludeAmbiguous: false,
    })
    expect(empty.ok).toBe(false)
  })

  it('generates hex and base64url secrets with optional prefix', () => {
    const hexSecret = generateSecret({ byteLength: 32, encoding: 'hex', prefix: 'sk_' })
    expect(hexSecret.ok).toBe(true)
    if (hexSecret.ok) {
      expect(hexSecret.value).toMatch(/^sk_[0-9a-f]{64}$/)
    }

    const b64Secret = generateSecret({ byteLength: 32, encoding: 'base64url' })
    expect(b64Secret.ok).toBe(true)
    if (b64Secret.ok) {
      expect(b64Secret.value).toMatch(/^[A-Za-z0-9_-]{43}$/)
    }
  })
})
