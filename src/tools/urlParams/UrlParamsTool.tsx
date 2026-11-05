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

  const run = (nextMode: UrlParamsMode) => {
    setMode(nextMode)
    const result = nextMode === 'params-to-json' ? urlParamsToJson(input) : jsonToUrlParams(input)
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
      title="URL 参数 ↔ JSON"
      description="在查询参数和 JSON 对象之间互转；重复参数会保留为数组。"
      inputLabel="输入内容"
      outputLabel="处理结果"
      input={input}
      output={output}
      error={error}
      onInputChange={setInput}
      onRun={() => run(mode)}
      onClear={() => { setInput(''); setOutput(''); setError('') }}
      onExample={() => setInput(paramsToJson ? '?name=工具+箱&tag=a&tag=b' : '{"name":"工具 箱","tag":["a","b"]}')}
      shortcutLabel={paramsToJson ? 'URL 参数转 JSON' : 'JSON 转 URL 参数'}
      actions={[
        { label: 'URL 参数转 JSON', onRun: () => run('params-to-json') },
        { label: 'JSON 转 URL 参数', onRun: () => run('json-to-params') },
      ]}
    />
  )
}
