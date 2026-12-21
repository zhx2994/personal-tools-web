export type HashAlgorithm = 'MD5' | 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512'

export interface HashRow {
  algorithm: HashAlgorithm
  label: string
  hex: string
}

const MD5_SHIFT = [
  7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
  5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
  4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
  6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
]

const MD5_K = Array.from({ length: 64 }, (_, index) =>
  Math.floor(Math.abs(Math.sin(index + 1)) * 0x100000000) >>> 0,
)

function leftRotate(value: number, bits: number): number {
  return ((value << bits) | (value >>> (32 - bits))) >>> 0
}

export function md5Bytes(input: Uint8Array): Uint8Array {
  const originalBitLen = input.length * 8
  const paddedLen = (((input.length + 8) >>> 6) + 1) << 6
  const buffer = new Uint8Array(paddedLen)
  buffer.set(input)
  buffer[input.length] = 0x80

  const view = new DataView(buffer.buffer)
  view.setUint32(paddedLen - 8, originalBitLen >>> 0, true)
  view.setUint32(paddedLen - 4, Math.floor(originalBitLen / 0x100000000) >>> 0, true)

  let a0 = 0x67452301
  let b0 = 0xefcdab89
  let c0 = 0x98badcfe
  let d0 = 0x10325476

  const words = new Uint32Array(16)
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let index = 0; index < 16; index += 1) {
      words[index] = view.getUint32(offset + index * 4, true)
    }

    let a = a0
    let b = b0
    let c = c0
    let d = d0

    for (let i = 0; i < 64; i += 1) {
      let f: number
      let g: number
      if (i < 16) {
        f = (b & c) | (~b & d)
        g = i
      } else if (i < 32) {
        f = (d & b) | (~d & c)
        g = (5 * i + 1) % 16
      } else if (i < 48) {
        f = b ^ c ^ d
        g = (3 * i + 5) % 16
      } else {
        f = c ^ (b | ~d)
        g = (7 * i) % 16
      }

      const temp = d
      d = c
      c = b
      const sum = (a + (f >>> 0) + MD5_K[i] + words[g]) >>> 0
      b = (b + leftRotate(sum, MD5_SHIFT[i])) >>> 0
      a = temp
    }

    a0 = (a0 + a) >>> 0
    b0 = (b0 + b) >>> 0
    c0 = (c0 + c) >>> 0
    d0 = (d0 + d) >>> 0
  }

  const out = new Uint8Array(16)
  const outView = new DataView(out.buffer)
  outView.setUint32(0, a0, true)
  outView.setUint32(4, b0, true)
  outView.setUint32(8, c0, true)
  outView.setUint32(12, d0, true)
  return out
}

export function hmacMd5Bytes(key: Uint8Array, message: Uint8Array): Uint8Array {
  const blockSize = 64
  const normalizedKey = key.length > blockSize ? md5Bytes(key) : key
  const oPad = new Uint8Array(blockSize)
  const iPad = new Uint8Array(blockSize)
  oPad.fill(0x5c)
  iPad.fill(0x36)
  for (let i = 0; i < normalizedKey.length; i += 1) {
    oPad[i] ^= normalizedKey[i]
    iPad[i] ^= normalizedKey[i]
  }
  const inner = new Uint8Array(blockSize + message.length)
  inner.set(iPad)
  inner.set(message, blockSize)
  const innerHash = md5Bytes(inner)

  const outer = new Uint8Array(blockSize + innerHash.length)
  outer.set(oPad)
  outer.set(innerHash, blockSize)
  return md5Bytes(outer)
}

export function bytesToHex(bytes: Uint8Array, uppercase = false): string {
  let hex = ''
  for (const byte of bytes) {
    hex += byte.toString(16).padStart(2, '0')
  }
  return uppercase ? hex.toUpperCase() : hex
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  return copy.buffer
}

async function webCryptoDigest(algorithm: Exclude<HashAlgorithm, 'MD5'>, data: Uint8Array): Promise<Uint8Array> {
  const digest = await globalThis.crypto.subtle.digest(algorithm, toArrayBuffer(data))
  return new Uint8Array(digest)
}

async function webCryptoHmac(
  algorithm: Exclude<HashAlgorithm, 'MD5'>,
  keyBytes: Uint8Array,
  data: Uint8Array,
): Promise<Uint8Array> {
  const cryptoKey = await globalThis.crypto.subtle.importKey(
    'raw',
    toArrayBuffer(keyBytes),
    { name: 'HMAC', hash: { name: algorithm } },
    false,
    ['sign'],
  )
  const signature = await globalThis.crypto.subtle.sign('HMAC', cryptoKey, toArrayBuffer(data))
  return new Uint8Array(signature)
}

const SHA_ALGORITHMS: Exclude<HashAlgorithm, 'MD5'>[] = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']

export async function computeHashes(
  data: Uint8Array,
  options?: { secretKey?: string; uppercase?: boolean },
): Promise<HashRow[]> {
  const uppercase = options?.uppercase ?? false
  const secretKey = options?.secretKey ?? ''
  const useHmac = secretKey.length > 0

  if (useHmac) {
    const keyBytes = new TextEncoder().encode(secretKey)
    const md5Row: HashRow = {
      algorithm: 'MD5',
      label: 'HMAC-MD5',
      hex: bytesToHex(hmacMd5Bytes(keyBytes, data), uppercase),
    }
    const shaRows = await Promise.all(
      SHA_ALGORITHMS.map(async (algorithm): Promise<HashRow> => ({
        algorithm,
        label: `HMAC-${algorithm}`,
        hex: bytesToHex(await webCryptoHmac(algorithm, keyBytes, data), uppercase),
      })),
    )
    return [md5Row, ...shaRows]
  }

  const md5Row: HashRow = {
    algorithm: 'MD5',
    label: 'MD5',
    hex: bytesToHex(md5Bytes(data), uppercase),
  }
  const shaRows = await Promise.all(
    SHA_ALGORITHMS.map(async (algorithm): Promise<HashRow> => ({
      algorithm,
      label: algorithm,
      hex: bytesToHex(await webCryptoDigest(algorithm, data), uppercase),
    })),
  )
  return [md5Row, ...shaRows]
}

export function matchExpectedHash(
  expected: string,
  rows: HashRow[],
): { matched: true; label: string } | { matched: false } | null {
  const normalized = expected.trim().toLowerCase()
  if (!normalized) return null
  const found = rows.find((row) => row.hex.toLowerCase() === normalized)
  return found ? { matched: true, label: found.label } : { matched: false }
}
