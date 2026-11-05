import { useState } from 'react'
import { TextToolLayout } from '../../components/TextToolLayout'
import { useDraft } from '../../state/storage'
import { decodeBase64Text, encodeBase64Text } from './base64Transform'

export function Base64Tool() {
  const [input, setInput] = useDraft('base64')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')
  const run = (nextMode: 'encode' | 'decode') => {
    setMode(nextMode)
    const result = nextMode === 'encode' ? encodeBase64Text(input) : decodeBase64Text(input)
    if (result.ok) { setOutput(result.value); setError('') }
    else { setOutput(''); setError(result.error.message) }
  }
  return (
    <TextToolLayout
      title="Base64"
      description="按 UTF-8 处理中文和 Emoji；解码仅接受标准 Base64。"
      inputLabel="输入内容"
      outputLabel="处理结果"
      input={input}
      output={output}
      error={error}
      onInputChange={setInput}
      onRun={() => run(mode)}
      onClear={() => { setInput(''); setOutput(''); setError('') }}
      onExample={() => setInput(mode === 'encode' ? '你好，个人工具箱 🧰' : '5L2g5aW977yM5Liq5Lq65bel5YW3566xIPCfp7A=')}
      shortcutLabel={mode === 'encode' ? '编码' : '解码'}
      actions={[
        { label: '编码', onRun: () => run('encode') },
        { label: '解码', onRun: () => run('decode') },
      ]}
    />
  )
}
