import { describe, expect, it } from 'vitest'
import { jsonToUrlParams, urlParamsToJson } from './urlParamsTransform'

describe('URL parameters and JSON transforms', () => {
  it('converts URL parameters to two-space-indented JSON', () => {
    expect(urlParamsToJson('test=1&abc=2')).toEqual({
      ok: true,
      value: '{\n  "test": "1",\n  "abc": "2"\n}',
    })
  })

  it('accepts a question mark and decodes percent sequences and plus spaces', () => {
    expect(urlParamsToJson('  ?name=%E5%B7%A5%E5%85%B7+%E7%AE%B1  ')).toEqual({
      ok: true,
      value: '{\n  "name": "工具 箱"\n}',
    })
  })

  it('preserves repeated keys as ordered string arrays', () => {
    expect(urlParamsToJson('tag=a&tag=b&tag=c')).toEqual({
      ok: true,
      value: '{\n  "tag": [\n    "a",\n    "b",\n    "c"\n  ]\n}',
    })
  })

  it('preserves property names that overlap with object prototype fields', () => {
    expect(urlParamsToJson('__proto__=safe&constructor=value')).toEqual({
      ok: true,
      value: '{\n  "__proto__": "safe",\n  "constructor": "value"\n}',
    })
  })

  it.each(['', '   ', '?', ' ? '])('rejects empty URL parameter input: %j', (input) => {
    expect(urlParamsToJson(input)).toMatchObject({
      ok: false,
      error: { code: 'empty-url-params' },
    })
  })

  it('converts a JSON object and primitive arrays to encoded URL parameters', () => {
    expect(
      jsonToUrlParams(
        '{"test":"1","abc":"2","enabled":true,"count":3,"empty":null,"tag":["a","b"]}',
      ),
    ).toEqual({
      ok: true,
      value: 'test=1&abc=2&enabled=true&count=3&empty=null&tag=a&tag=b',
    })
  })

  it('uses standard query encoding rules', () => {
    expect(jsonToUrlParams('{"name":"工具 箱","symbol":"a&b=c"}')).toEqual({
      ok: true,
      value: 'name=%E5%B7%A5%E5%85%B7+%E7%AE%B1&symbol=a%26b%3Dc',
    })
  })

  it.each([
    ['', 'empty-json'],
    ['{"broken":}', 'invalid-json'],
    ['null', 'invalid-json-root'],
    ['[]', 'invalid-json-root'],
    ['"text"', 'invalid-json-root'],
    ['{"nested":{"value":1}}', 'unsupported-json-value'],
    ['{"nested":[["value"]]}', 'unsupported-json-value'],
    ['{"empty":[]}', 'empty-array'],
    ['{"huge":1e400}', 'non-finite-number'],
  ])('rejects unsupported JSON input %s', (input, code) => {
    expect(jsonToUrlParams(input)).toMatchObject({ ok: false, error: { code } })
  })
})
