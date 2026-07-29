import { failure, success, type TransformResult } from '../../domain/result'

const STANDARD_BASE64 = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/

function bytesToBinary(bytes: Uint8Array): string {
  let binary = ''
  for (let start = 0; start < bytes.length; start += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(start, start + 0x8000))
  }
  return binary
}

export function encodeBase64Text(input: string): TransformResult<string> {
  return success(btoa(bytesToBinary(new TextEncoder().encode(input))))
}

export function decodeBase64Text(input: string): TransformResult<string> {
  const normalized = input.trim()
  if (!STANDARD_BASE64.test(normalized)) {
    return failure({
      code: 'invalid-base64',
      message: '这不是有效的标准 Base64，请检查字符和填充。',
    })
  }

  try {
    const binary = atob(normalized)
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0))
    return success(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
  } catch {
    return failure({
      code: 'invalid-base64',
      message: 'Base64 无法解码为 UTF-8 文本。',
    })
  }
}
