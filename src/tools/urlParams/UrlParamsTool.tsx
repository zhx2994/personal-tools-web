import { useState } from 'react'
import { TextToolLayout } from '../../components/TextToolLayout'
import { useDraft } from '../../state/storage'
import { jsonToUrlParams, urlParamsToJson } from './urlParamsTransform'

type UrlParamsMode = 'params-to-json' | 'json-to-params'

export function UrlParamsTool() {
  const [input, setInput] = useDraft('url-params')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [mode, setMode] = useState<UrlParamsMode>('params-to-json')
  const paramsToJson = mode === 'params-to-json'

  const run = () => {
    const result = paramsToJson ? urlParamsToJson(input) : jsonToUrlParams(input)
    if (result.ok) {
      setOutput(result.value)
      setError('')
    } else {
      setOutput('')
      setError(result.error.message)
    }
  }

  const switchMode = (nextMode: UrlParamsMode) => {
    setMode(nextMode)
    setOutput('')
    setError('')
  }

  return (
    <TextToolLayout
      title="URL 参数 ↔ JSON"
      description="在查询参数和 JSON 对象之间互转；重复参数会保留为数组。"
      inputLabel={paramsToJson ? 'URL 参数输入' : 'JSON 输入'}
      outputLabel={paramsToJson ? 'JSON 输出' : 'URL 参数输出'}
      input={input}
      output={output}
      error={error}
      onInputChange={setInput}
      onRun={run}
      onClear={() => { setInput(''); setOutput(''); setError('') }}
      onExample={() => setInput(paramsToJson ? '?name=工具+箱&tag=a&tag=b' : '{"name":"工具 箱","tag":["a","b"]}')}
      primaryLabel={paramsToJson ? '转换为 JSON' : '转换为 URL 参数'}
      controls={
        <div className="segmented" role="group" aria-label="URL 参数与 JSON 操作">
          <button
            aria-pressed={paramsToJson}
            data-active={paramsToJson}
            onClick={() => switchMode('params-to-json')}
          >
            URL 参数转 JSON
          </button>
          <button
            aria-pressed={!paramsToJson}
            data-active={!paramsToJson}
            onClick={() => switchMode('json-to-params')}
          >
            JSON 转 URL 参数
          </button>
        </div>
      }
    />
  )
}
