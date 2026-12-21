import { describe, expect, it } from 'vitest'
import { bytesToHex, computeHashes, hmacMd5Bytes, matchExpectedHash, md5Bytes } from './hashTransform'

const encode = (text: string) => new TextEncoder().encode(text)

describe('hashTransform', () => {
  it('matches official RFC 1321 MD5 test vectors', () => {
    expect(bytesToHex(md5Bytes(encode('')))).toBe('d41d8cd98f00b204e9800998ecf8427e')
    expect(bytesToHex(md5Bytes(encode('abc')))).toBe('900150983cd24fb0d6963f7d28e17f72')
    expect(bytesToHex(md5Bytes(encode('message digest')))).toBe('f96b697d7cb7938d525a2f31aaf161d0')
  })

  it('matches RFC 2104 HMAC-MD5 test vector', () => {
    const key = encode('Jefe')
    const data = encode('what do ya want for nothing?')
    expect(bytesToHex(hmacMd5Bytes(key, data))).toBe('750c783e6ab0b503eaa86e310a5db738')
  })

  it('computes SHA-256, HMAC-SHA256, uppercase output, and hash verification', async () => {
    const rows = await computeHashes(encode('abc'))
    const sha256 = rows.find((row) => row.algorithm === 'SHA-256')
    expect(sha256?.hex).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')

    expect(matchExpectedHash('BA7816BF8F01CFEA414140DE5DAE2223B00361A396177A9CB410FF61F20015AD', rows)).toEqual({
      matched: true,
      label: 'SHA-256',
    })
    expect(matchExpectedHash('0000', rows)).toEqual({ matched: false })

    const hmacRows = await computeHashes(encode('what do ya want for nothing?'), {
      secretKey: 'Jefe',
      uppercase: true,
    })
    const hmacSha256 = hmacRows.find((row) => row.algorithm === 'SHA-256')
    expect(hmacSha256?.label).toBe('HMAC-SHA-256')
    expect(hmacSha256?.hex).toBe('5BDCC146BF60754E6A042426089575C75A003F089D2739839DEC58B964EC3843')
  })
})
