import type { KeyboardEvent, ReactNode } from 'react'
import { CopyButton } from './CopyButton'

interface TextToolLayoutProps {
  title: string
  description: string
  inputLabel: string
  outputLabel: string
  input: string
  output: string
  error?: string
  onInputChange: (value: string) => void
  onRun: () => void
  onClear: () => void
  onExample: () => void
  primaryLabel: string
  controls?: ReactNode
}

export function TextToolLayout(props: TextToolLayoutProps) {
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault()
      props.onRun()
    }
  }

  return (
    <section className="tool-page">
      <header className="tool-header">
        <p className="eyebrow">本地工具</p>
        <h1>{props.title}</h1>
        <p>{props.description}</p>
      </header>
      {props.controls}
      <div className="editor-grid">
        <label className="editor-panel">
          <span>{props.inputLabel}</span>
          <textarea value={props.input} onChange={(event) => props.onInputChange(event.target.value)} onKeyDown={onKeyDown} />
        </label>
        <label className="editor-panel">
          <span>{props.outputLabel}</span>
          <textarea value={props.output} readOnly />
        </label>
      </div>
      {props.error && <p className="error-message" role="alert">{props.error}</p>}
      <div className="action-row">
        <button className="primary-button" onClick={props.onRun}>{props.primaryLabel}</button>
        <CopyButton value={props.output} />
        <button className="secondary-button" onClick={props.onExample}>示例</button>
        <button className="quiet-button" onClick={props.onClear}>清空</button>
        <span className="shortcut">⌘/Ctrl + Enter</span>
      </div>
    </section>
  )
}
