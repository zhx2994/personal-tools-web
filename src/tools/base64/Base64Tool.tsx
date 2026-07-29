import { useState } from 'react'
import { TextToolLayout } from '../../components/TextToolLayout'
import { useDraft } from '../../state/storage'
import { decodeBase64Text, encodeBase64Text } from './base64Transform'

export function Base64Tool() {
  const [input, setInput] = useDraft('base64')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')
  const run = () => {
    const result = mode === 'encode' ? encodeBase64Text(input) : decodeBase64Text(input)
    if (result.ok) { setOutput(result.value); setError('') }
    else setError(result.error.message)
  }
  return (
    <TextToolLayout
      title="Base64"
      description="按 UTF-8 处理中文和 Emoji；解码仅接受标准 Base64。"
      inputLabel={mode === 'encode' ? '文本输入' : 'Base64 输入'}
      outputLabel={mode === 'encode' ? 'Base64 输出' : '文本输出'}
      input={input}
      output={output}
      error={error}
      onInputChange={setInput}
      onRun={run}
      onClear={() => { setInput(''); setOutput(''); setError('') }}
      onExample={() => setInput(mode === 'encode' ? '你好，个人工具箱 🧰' : '5L2g5aW977yM5Liq5Lq65bel5YW3566xIPCfp7A=')}
      primaryLabel={mode === 'encode' ? '编码' : '解码'}
      controls={
        <div className="segmented" role="group" aria-label="Base64 操作">
          <button aria-pressed={mode === 'encode'} data-active={mode === 'encode'} onClick={() => setMode('encode')}>编码</button>
          <button aria-pressed={mode === 'decode'} data-active={mode === 'decode'} onClick={() => setMode('decode')}>解码</button>
        </div>
      }
    />
  )
}
