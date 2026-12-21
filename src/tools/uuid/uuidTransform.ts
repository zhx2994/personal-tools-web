import { failure, success, type TransformResult } from '../../domain/result'

export interface UuidFormatOptions {
  uppercase?: boolean
  noHyphens?: boolean
}

export interface PasswordOptions {
  length: number
  lowercase: boolean
  uppercase: boolean
  digits: boolean
  symbols: boolean
  excludeAmbiguous: boolean
}

export interface SecretOptions {
  byteLength: number
  encoding: 'hex' | 'base64url'
  prefix?: string
}

function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length)
  globalThis.crypto.getRandomValues(bytes)
  return bytes
}

function randomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0
  const maxUint32 = 0x100000000
  const limit = maxUint32 - (maxUint32 % maxExclusive)
  const buf = new Uint32Array(1)
  while (true) {
    globalThis.crypto.getRandomValues(buf)
    if (buf[0] < limit) return buf[0] % maxExclusive
  }
}

function formatUuidBytes(bytes: Uint8Array, options?: UuidFormatOptions): string {
  let hex = ''
  for (const byte of bytes) {
    hex += byte.toString(16).padStart(2, '0')
  }
  const formatted = options?.noHyphens
    ? hex
    : `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
  return options?.uppercase ? formatted.toUpperCase() : formatted
}

export function generateUuidV4(options?: UuidFormatOptions): string {
  const bytes = randomBytes(16)
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  return formatUuidBytes(bytes, options)
}

export function generateUuidV7(nowMs = Date.now(), options?: UuidFormatOptions): string {
  const bytes = randomBytes(16)
  const timestamp = BigInt(Math.max(0, Math.trunc(nowMs)))
  bytes[0] = Number((timestamp >> 40n) & 0xffn)
  bytes[1] = Number((timestamp >> 32n) & 0xffn)
  bytes[2] = Number((timestamp >> 24n) & 0xffn)
  bytes[3] = Number((timestamp >> 16n) & 0xffn)
  bytes[4] = Number((timestamp >> 8n) & 0xffn)
  bytes[5] = Number(timestamp & 0xffn)
  bytes[6] = (bytes[6] & 0x0f) | 0x70
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  return formatUuidBytes(bytes, options)
}

const LOWER = 'abcdefghijklmnopqrstuvwxyz'
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const DIGITS = '0123456789'
const SYMBOLS = '!@#$%^&*()-_=+[]{}|;:,.<>?'
const AMBIGUOUS = new Set(['0', 'O', '1', 'l', 'I'])

function filterAmbiguous(chars: string, exclude: boolean): string {
  if (!exclude) return chars
  return [...chars].filter((ch) => !AMBIGUOUS.has(ch)).join('')
}

export function generatePassword(options: PasswordOptions): TransformResult<string> {
  const length = Math.trunc(options.length)
  if (!Number.isFinite(length) || length < 4 || length > 128) {
    return failure({ code: 'invalid-length', message: '密码长度需在 4 到 128 之间。' })
  }

  const pools: string[] = []
  if (options.lowercase) pools.push(filterAmbiguous(LOWER, options.excludeAmbiguous))
  if (options.uppercase) pools.push(filterAmbiguous(UPPER, options.excludeAmbiguous))
  if (options.digits) pools.push(filterAmbiguous(DIGITS, options.excludeAmbiguous))
  if (options.symbols) pools.push(SYMBOLS)

  if (pools.length === 0) {
    return failure({ code: 'no-charset', message: '请至少选择一种字符类型。' })
  }

  const allChars = pools.join('')
  const result: string[] = []

  // Guarantee at least one char from each selected pool
  for (const pool of pools) {
    if (result.length < length) {
      result.push(pool[randomInt(pool.length)])
    }
  }
  while (result.length < length) {
    result.push(allChars[randomInt(allChars.length)])
  }

  // Cryptographic Fisher-Yates shuffle
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIdx = randomInt(index + 1)
    const temp = result[index]
    result[index] = result[swapIdx]
    result[swapIdx] = temp
  }

  return success(result.join(''))
}

export function generateSecret(options: SecretOptions): TransformResult<string> {
  const byteLength = Math.trunc(options.byteLength)
  if (!Number.isFinite(byteLength) || byteLength < 8 || byteLength > 128) {
    return failure({ code: 'invalid-bytes', message: '密钥字节数需在 8 到 128 之间。' })
  }

  const bytes = randomBytes(byteLength)
  let token: string
  if (options.encoding === 'hex') {
    token = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  } else {
    let binary = ''
    for (const byte of bytes) binary += String.fromCharCode(byte)
    token = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
  }

  const prefix = options.prefix?.trim() ?? ''
  return success(`${prefix}${token}`)
}

export function clampBatchCount(count: number): number {
  if (!Number.isFinite(count)) return 1
  return Math.min(50, Math.max(1, Math.trunc(count)))
}
