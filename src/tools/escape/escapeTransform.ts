import { failure, success, type TransformResult } from '../../domain/result'

export function escapeText(input: string): TransformResult<string> {
  return success(JSON.stringify(input).slice(1, -1))
}

export function unescapeText(input: string): TransformResult<string> {
  const trimmed = input.trim()
  if (trimmed.length >= 2 && trimmed.startsWith('"') && trimmed.endsWith('"')) {
    try {
      const parsed = JSON.parse(trimmed)
      if (typeof parsed === 'string') {
        return success(parsed)
      }
    } catch {
      // Fall through to sequence-based unescaping below
    }
  }

  let output = ''
  for (let index = 0; index < input.length; index += 1) {
    const ch = input[index]
    if (ch !== '\\') {
      output += ch
      continue
    }
    if (index + 1 >= input.length) {
      return failure({
        code: 'trailing-backslash',
        message: '末尾存在未闭合的反斜杠 \\，无法完成反转义。',
      })
    }
    const next = input[index + 1]
    switch (next) {
      case 'n':
        output += '\n'
        index += 1
        break
      case 'r':
        output += '\r'
        index += 1
        break
      case 't':
        output += '\t'
        index += 1
        break
      case 'b':
        output += '\b'
        index += 1
        break
      case 'f':
        output += '\f'
        index += 1
        break
      case '"':
        output += '"'
        index += 1
        break
      case "'":
        output += "'"
        index += 1
        break
      case '\\':
        output += '\\'
        index += 1
        break
      case '/':
        output += '/'
        index += 1
        break
      case 'u': {
        if (input[index + 2] === '{') {
          const closeIdx = input.indexOf('}', index + 3)
          const hex = closeIdx > index + 3 ? input.slice(index + 3, closeIdx) : ''
          if (!hex || !/^[0-9a-fA-F]{1,6}$/.test(hex)) {
            return failure({
              code: 'invalid-unicode',
              message: `位置 ${index + 1} 存在无效的 Unicode 转义 \\u{...}。`,
            })
          }
          const codePoint = Number.parseInt(hex, 16)
          if (codePoint > 0x10ffff) {
            return failure({
              code: 'invalid-unicode',
              message: `Unicode 码点超出合法范围：\\u{${hex}}。`,
            })
          }
          output += String.fromCodePoint(codePoint)
          index = closeIdx
        } else {
          const hex = input.slice(index + 2, index + 6)
          if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
            return failure({
              code: 'invalid-unicode',
              message: `位置 ${index + 1} 存在无效的 Unicode 转义 \\u${hex}。`,
            })
          }
          output += String.fromCharCode(Number.parseInt(hex, 16))
          index += 5
        }
        break
      }
      default:
        output += '\\' + next
        index += 1
        break
    }
  }

  return success(output)
}

export function unicodeToText(input: string): TransformResult<string> {
  const invalidBrace = input.match(/\\u\{[^}]*\}/g)?.find((seq) => {
    const hex = seq.slice(3, -1)
    return !/^[0-9a-fA-F]{1,6}$/.test(hex) || Number.parseInt(hex, 16) > 0x10ffff
  })
  if (invalidBrace) {
    return failure({
      code: 'invalid-unicode',
      message: `包含无效的 Unicode 码点：${invalidBrace}`,
    })
  }

  const invalidFixed = input.match(/\\u(?!\{)(?![0-9a-fA-F]{4}).{0,4}/)
  if (invalidFixed) {
    return failure({
      code: 'invalid-unicode',
      message: `包含不完整的 Unicode 序列：${invalidFixed[0]}`,
    })
  }

  const decoded = input
    .replace(/\\u\{([0-9a-fA-F]{1,6})\}/g, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex: string) =>
      String.fromCharCode(Number.parseInt(hex, 16)),
    )

  return success(decoded)
}

export function textToUnicode(input: string): TransformResult<string> {
  let result = ''
  for (let index = 0; index < input.length; index += 1) {
    const code = input.charCodeAt(index)
    if (code > 0x7f) {
      result += `\\u${code.toString(16).padStart(4, '0')}`
    } else {
      result += input[index]
    }
  }
  return success(result)
}
