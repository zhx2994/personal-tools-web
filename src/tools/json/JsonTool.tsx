import { useState } from 'react'
import { TextToolLayout } from '../../components/TextToolLayout'
import { useDraft } from '../../state/storage'
import { formatJson, minifyJson, validateJson } from './jsonTransform'

type JsonAction = 'format' | 'minify' | 'validate'

export function JsonTool() {
  const [input, setInput] = useDraft('json')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [action, setAction] = useState<JsonAction>('format')

  const run = () => {
    const result =
      action === 'format' ? formatJson(input) : action === 'minify' ? minifyJson(input) : validateJson(input)
    if (result.ok) {
      setOutput(result.value)
      setError('')
    } else {
      const position = result.error.line ? `（第 ${result.error.line} 行，第 ${result.error.column} 列）` : ''
      setError(`${result.error.message}${position}`)
    }
  }

  const labels = { format: '格式化', minify: '压缩', validate: '校验' }
  return (
    <TextToolLayout
      title="JSON"
      description="格式化、压缩或校验 JSON；错误不会覆盖你的原文。"
      inputLabel="JSON 输入"
      outputLabel="JSON 输出"
      input={input}
      output={output}
      error={error}
      onInputChange={setInput}
      onRun={run}
      onClear={() => { setInput(''); setOutput(''); setError('') }}
      onExample={() => setInput('{"name":"个人工具箱","local":true,"tools":["JSON","Base64","URL","时间戳"]}')}
      primaryLabel={`执行${labels[action]}`}
      controls={
        <div className="segmented" role="group" aria-label="JSON 操作">
          {(Object.keys(labels) as JsonAction[]).map((value) => (
            <button
              key={value}
              data-active={action === value}
              aria-pressed={action === value}
              onClick={() => setAction(value)}
            >
              {labels[value]}
            </button>
          ))}
        </div>
      }
    />
  )
}
