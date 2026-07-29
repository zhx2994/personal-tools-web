import { useState } from 'react'
import { TextToolLayout } from '../../components/TextToolLayout'
import { useDraft } from '../../state/storage'
import { decodeUrlComponent, encodeUrlComponent } from './urlTransform'

export function UrlTool() {
  const [input, setInput] = useDraft('url')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')
  const run = () => {
    const result = mode === 'encode' ? encodeUrlComponent(input) : decodeUrlComponent(input)
    if (result.ok) { setOutput(result.value); setError('') }
    else setError(result.error.message)
  }
  return (
    <TextToolLayout
      title="URL 组件"
      description="适合处理查询参数值或路径片段，不会智能拆分整条 URL。"
      inputLabel={mode === 'encode' ? '文本输入' : 'URL 组件输入'}
      outputLabel={mode === 'encode' ? '编码输出' : '解码输出'}
      input={input}
      output={output}
      error={error}
      onInputChange={setInput}
      onRun={run}
      onClear={() => { setInput(''); setOutput(''); setError('') }}
      onExample={() => setInput(mode === 'encode' ? '关键词=个人工具箱&类型=开发' : '%E5%B7%A5%E5%85%B7%20%E7%AE%B1')}
      primaryLabel={mode === 'encode' ? '编码' : '解码'}
      controls={
        <div className="segmented" role="group" aria-label="URL 组件操作">
          <button aria-pressed={mode === 'encode'} data-active={mode === 'encode'} onClick={() => setMode('encode')}>编码</button>
          <button aria-pressed={mode === 'decode'} data-active={mode === 'decode'} onClick={() => setMode('decode')}>解码</button>
        </div>
      }
    />
  )
}
