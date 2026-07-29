import { describe, expect, it } from 'vitest'
import { decodeUrlComponent, encodeUrlComponent } from './urlTransform'

describe('URL component transforms', () => {
  it('round-trips Chinese, spaces, and query separators', () => {
    const source = '关键词=工具 箱&类型=开发?来源=#收藏'
    const encoded = encodeUrlComponent(source)
    expect(encoded.ok).toBe(true)
    if (encoded.ok) expect(decodeUrlComponent(encoded.value)).toEqual({ ok: true, value: source })
  })

  it('reports an invalid percent sequence', () => {
    const result = decodeUrlComponent('%E0%A4%A')
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error.code).toBe('invalid-url-component')
  })
})
