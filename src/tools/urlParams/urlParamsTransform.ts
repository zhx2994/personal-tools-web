import { failure, success, type TransformResult } from '../../domain/result'

type JsonPrimitive = string | number | boolean | null

export function urlParamsToJson(input: string): TransformResult<string> {
  const normalized = input.trim().replace(/^\?/, '')
  if (!normalized) {
    return failure({ code: 'empty-url-params', message: '请输入 URL 参数。' })
  }

  const values = new Map<string, string | string[]>()
  for (const [key, value] of new URLSearchParams(normalized)) {
    const current = values.get(key)
    if (current === undefined) {
      values.set(key, value)
    } else if (Array.isArray(current)) {
      current.push(value)
    } else {
      values.set(key, [current, value])
    }
  }

  return success(JSON.stringify(Object.fromEntries(values), null, 2))
}

function primitiveValue(value: unknown, key: string): TransformResult<JsonPrimitive> {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') {
    return success(value)
  }
  if (typeof value === 'number') {
    return Number.isFinite(value)
      ? success(value)
      : failure({ code: 'non-finite-number', message: `属性“${key}”不能使用非有限数字。` })
  }
  return failure({
    code: 'unsupported-json-value',
    message: `属性“${key}”只支持字符串、数字、布尔值、null 或这些值组成的一维数组。`,
  })
}

export function jsonToUrlParams(input: string): TransformResult<string> {
  if (!input.trim()) {
    return failure({ code: 'empty-json', message: '请输入 JSON 对象。' })
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(input)
  } catch {
    return failure({ code: 'invalid-json', message: 'JSON 语法无效，请检查引号、逗号和括号。' })
  }

  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return failure({ code: 'invalid-json-root', message: 'JSON 根值必须是对象。' })
  }

  const entries: Array<[string, JsonPrimitive[]]> = []
  for (const [key, value] of Object.entries(parsed)) {
    const rawValues = Array.isArray(value) ? value : [value]
    if (rawValues.length === 0) {
      return failure({ code: 'empty-array', message: `属性“${key}”不能使用空数组。` })
    }

    const converted: JsonPrimitive[] = []
    for (const item of rawValues) {
      const result = primitiveValue(item, key)
      if (!result.ok) return result
      converted.push(result.value)
    }
    entries.push([key, converted])
  }

  const params = new URLSearchParams()
  for (const [key, values] of entries) {
    for (const value of values) params.append(key, String(value))
  }
  return success(params.toString())
}
