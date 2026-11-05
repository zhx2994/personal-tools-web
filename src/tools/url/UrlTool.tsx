import { useState } from 'react'
import { TextToolLayout } from '../../components/TextToolLayout'
import { useDraft } from '../../state/storage'
import { decodeUrlComponent, encodeUrlComponent } from './urlTransform'

export function UrlTool() {
  const [input, setInput] = useDraft('url')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')
  const run = (nextMode: 'encode' | 'decode') => {
    setMode(nextMode)
    const result = nextMode === 'encode' ? encodeUrlComponent(input) : decodeUrlComponent(input)
    if (result.ok) { setOutput(result.value); setError('') }
    else { setOutput(''); setError(result.error.message) }
  }
  return (
    <TextToolLayout
      title="URL 组件"
      description="适合处理查询参数值或路径片段，不会智能拆分整条 URL。"
      inputLabel="输入内容"
      outputLabel="处理结果"
      input={input}
      output={output}
      error={error}
      onInputChange={setInput}
      onRun={() => run(mode)}
      onClear={() => { setInput(''); setOutput(''); setError('') }}
      onExample={() => setInput(mode === 'encode' ? '关键词=个人工具箱&类型=开发' : '%E5%B7%A5%E5%85%B7%20%E7%AE%B1')}
      shortcutLabel={mode === 'encode' ? '编码' : '解码'}
      actions={[
        { label: '编码', onRun: () => run('encode') },
        { label: '解码', onRun: () => run('decode') },
      ]}
    />
  )
}
