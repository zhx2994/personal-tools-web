import { useState } from 'react'
import { TextToolLayout } from '../../components/TextToolLayout'
import { useDraft } from '../../state/storage'
import { escapeText, textToUnicode, unescapeText, unicodeToText } from './escapeTransform'

type EscapeAction = 'unescape' | 'escape' | 'unicode-to-text' | 'text-to-unicode'

const ACTION_LABELS: Record<EscapeAction, string> = {
  unescape: '反转义',
  escape: '转义',
  'unicode-to-text': 'Unicode → 中文',
  'text-to-unicode': '中文 → Unicode',
}

const EXAMPLES: Record<EscapeAction, string> = {
  unescape: '"{\\"name\\":\\"\\u4e2a\\u4eba\\u5de5\\u5177\\u7bb1\\",\\"note\\":\\"第一行\\n第二行\\"}"',
  escape: '{"name":"个人工具箱","note":"第一行\n第二行"}',
  'unicode-to-text': '\\u4f60\\u597d\\uff0c\\u4e2a\\u4eba\\u5de5\\u5177\\u7bb1 \\ud83e\\uddf0',
  'text-to-unicode': '你好，个人工具箱 🧰',
}

export function EscapeTool() {
  const [input, setInput] = useDraft('escape')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [action, setAction] = useState<EscapeAction>('unescape')

  const run = (nextAction: EscapeAction) => {
    setAction(nextAction)
    const result =
      nextAction === 'unescape'
        ? unescapeText(input)
        : nextAction === 'escape'
          ? escapeText(input)
          : nextAction === 'unicode-to-text'
            ? unicodeToText(input)
            : textToUnicode(input)

    if (result.ok) {
      setOutput(result.value)
      setError('')
    } else {
      setOutput('')
      setError(result.error.message)
    }
  }

  return (
    <TextToolLayout
      title="字符串转义 / Unicode"
      description="处理日志中的转义字符串、换行符与 Unicode 编码；支持一键反转义引号包裹的 JSON 文本。"
      inputLabel="输入内容"
      outputLabel="处理结果"
      input={input}
      output={output}
      error={error}
      onInputChange={setInput}
      onRun={() => run(action)}
      onClear={() => {
        setInput('')
        setOutput('')
        setError('')
      }}
      onExample={() => setInput(EXAMPLES[action])}
      shortcutLabel={ACTION_LABELS[action]}
      actions={(Object.keys(ACTION_LABELS) as EscapeAction[]).map((key) => ({
        label: ACTION_LABELS[key],
        onRun: () => run(key),
      }))}
    />
  )
}
