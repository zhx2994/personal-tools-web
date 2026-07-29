import { failure, success, type TransformResult } from '../../domain/result'

function positionFromError(input: string, error: unknown) {
  const message = error instanceof Error ? error.message : ''
  const match = message.match(/position\s+(\d+)/i)
  if (!match) return {}

  const position = Number(match[1])
  const prefix = input.slice(0, position)
  const lines = prefix.split('\n')
  return { line: lines.length, column: lines.at(-1)!.length + 1 }
}

function parseJson(input: string): TransformResult<unknown> {
  if (!input.trim()) {
    return failure({ code: 'empty-json', message: '请输入 JSON 内容。' })
  }

  try {
    return success(JSON.parse(input))
  } catch (error) {
    return failure({
      code: 'invalid-json',
      message: 'JSON 语法无效，请检查引号、逗号和括号。',
      ...positionFromError(input, error),
    })
  }
}

export function formatJson(input: string): TransformResult<string> {
  const parsed = parseJson(input)
  return parsed.ok ? success(JSON.stringify(parsed.value, null, 2)) : parsed
}

export function minifyJson(input: string): TransformResult<string> {
  const parsed = parseJson(input)
  return parsed.ok ? success(JSON.stringify(parsed.value)) : parsed
}

export function validateJson(input: string): TransformResult<string> {
  const parsed = parseJson(input)
  return parsed.ok ? success('JSON 有效') : parsed
}
