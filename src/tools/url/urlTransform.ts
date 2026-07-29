import { failure, success, type TransformResult } from '../../domain/result'

export function encodeUrlComponent(input: string): TransformResult<string> {
  try {
    return success(encodeURIComponent(input))
  } catch {
    return failure({
      code: 'invalid-text',
      message: '文本包含无法编码的字符。',
    })
  }
}

export function decodeUrlComponent(input: string): TransformResult<string> {
  try {
    return success(decodeURIComponent(input))
  } catch {
    return failure({
      code: 'invalid-url-component',
      message: 'URL 组件包含无效或不完整的百分号编码。',
    })
  }
}
