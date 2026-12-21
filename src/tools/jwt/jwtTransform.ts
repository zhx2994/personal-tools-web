import { failure, success, type TransformResult } from '../../domain/result'

export interface JwtClaimInfo {
  key: string
  label: string
  raw: string
  formatted?: string
}

export interface JwtExpiryInfo {
  status: 'valid' | 'expired' | 'not-yet-valid' | 'none'
  summary: string
}

export interface DecodedJwt {
  header: Record<string, unknown>
  payload: Record<string, unknown>
  headerJson: string
  payloadJson: string
  signature: string
  algorithm: string
  type: string
  claims: JwtClaimInfo[]
  expiry: JwtExpiryInfo
}

const BASE64URL_RE = /^[A-Za-z0-9_-]+$/

function base64UrlDecodeUtf8(segment: string): string {
  if (!BASE64URL_RE.test(segment)) {
    throw new Error('invalid-base64url')
  }
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (segment.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
}

function base64UrlEncodeUtf8(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function formatDuration(diffSeconds: number): string {
  const abs = Math.abs(Math.round(diffSeconds))
  if (abs < 60) return `${abs} 秒`
  const days = Math.floor(abs / 86400)
  const hours = Math.floor((abs % 86400) / 3600)
  const minutes = Math.floor((abs % 3600) / 60)
  const parts: string[] = []
  if (days > 0) parts.push(`${days} 天`)
  if (hours > 0) parts.push(`${hours} 小时`)
  if (minutes > 0 && days === 0) parts.push(`${minutes} 分钟`)
  return parts.join(' ') || '不足 1 分钟'
}

function formatUnixClaim(seconds: number): string {
  const date = new Date(seconds * 1000)
  if (Number.isNaN(date.getTime())) return '无效时间'
  const pad = (value: number) => String(value).padStart(2, '0')
  const local = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  const utc = date.toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, ' UTC')
  return `${local}（${utc}）`
}

const CLAIM_LABELS: Record<string, string> = {
  iss: '签发者 (iss)',
  sub: '主体 (sub)',
  aud: '受众 (aud)',
  exp: '过期时间 (exp)',
  nbf: '生效时间 (nbf)',
  iat: '签发时间 (iat)',
  jti: '令牌 ID (jti)',
}

const TIME_CLAIMS = new Set(['exp', 'nbf', 'iat'])

export function decodeJwt(rawInput: string, nowMs = Date.now()): TransformResult<DecodedJwt> {
  const stripped = rawInput.trim().replace(/^Bearer\s+/i, '').trim()
  if (!stripped) {
    return failure({ code: 'empty', message: '请粘贴需要解析的 JWT Token。' })
  }

  const parts = stripped.split('.')
  if (parts.length !== 3 || !parts[0] || !parts[1]) {
    return failure({
      code: 'invalid-structure',
      message: 'JWT 应由点号分隔的 3 段组成（Header.Payload.Signature）。',
    })
  }

  let headerRaw: unknown
  let payloadRaw: unknown
  try {
    headerRaw = JSON.parse(base64UrlDecodeUtf8(parts[0]))
  } catch {
    return failure({
      code: 'invalid-header',
      message: '无法解析 JWT Header：请检查第一段是否为有效的 Base64URL JSON。',
    })
  }

  try {
    payloadRaw = JSON.parse(base64UrlDecodeUtf8(parts[1]))
  } catch {
    return failure({
      code: 'invalid-payload',
      message: '无法解析 JWT Payload：请检查第二段是否为有效的 Base64URL JSON。',
    })
  }

  if (!headerRaw || typeof headerRaw !== 'object' || Array.isArray(headerRaw)) {
    return failure({ code: 'invalid-header-type', message: 'JWT Header 必须是一个 JSON 对象。' })
  }
  if (!payloadRaw || typeof payloadRaw !== 'object' || Array.isArray(payloadRaw)) {
    return failure({ code: 'invalid-payload-type', message: 'JWT Payload 必须是一个 JSON 对象。' })
  }

  const header = headerRaw as Record<string, unknown>
  const payload = payloadRaw as Record<string, unknown>
  const nowSec = nowMs / 1000

  let expiry: JwtExpiryInfo = { status: 'none', summary: '未包含过期时间（exp）声明' }
  const exp = typeof payload.exp === 'number' && Number.isFinite(payload.exp) ? payload.exp : null
  const nbf = typeof payload.nbf === 'number' && Number.isFinite(payload.nbf) ? payload.nbf : null

  if (exp !== null && nowSec >= exp) {
    expiry = { status: 'expired', summary: `已过期（过期 ${formatDuration(nowSec - exp)}）` }
  } else if (nbf !== null && nowSec < nbf) {
    expiry = { status: 'not-yet-valid', summary: `尚未生效（${formatDuration(nbf - nowSec)}后生效）` }
  } else if (exp !== null) {
    expiry = { status: 'valid', summary: `有效期内（剩余 ${formatDuration(exp - nowSec)}）` }
  }

  const claims: JwtClaimInfo[] = []
  for (const key of Object.keys(CLAIM_LABELS)) {
    if (!(key in payload)) continue
    const value = payload[key]
    const raw = typeof value === 'string' ? value : JSON.stringify(value)
    const formatted =
      TIME_CLAIMS.has(key) && typeof value === 'number' && Number.isFinite(value)
        ? formatUnixClaim(value)
        : undefined
    claims.push({ key, label: CLAIM_LABELS[key], raw, formatted })
  }

  return success({
    header,
    payload,
    headerJson: JSON.stringify(header, null, 2),
    payloadJson: JSON.stringify(payload, null, 2),
    signature: parts[2],
    algorithm: typeof header.alg === 'string' ? header.alg : '未指定',
    type: typeof header.typ === 'string' ? header.typ : 'JWT',
    claims,
    expiry,
  })
}

export function createSampleJwt(nowMs = Date.now()): string {
  const iat = Math.floor(nowMs / 1000)
  const exp = iat + 7 * 86400
  const header = base64UrlEncodeUtf8(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const payload = base64UrlEncodeUtf8(
    JSON.stringify({
      iss: 'personal-tools-local',
      sub: 'user_2994',
      name: '个人工具箱示例',
      role: 'developer',
      iat,
      exp,
    }),
  )
  return `${header}.${payload}.demo_local_signature_not_verified`
}
