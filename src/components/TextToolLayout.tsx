import { AlertCircle, Maximize2, Minimize2 } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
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
  shortcutLabel: string
  actions: { label: string; onRun: () => void }[]
}

export function TextToolLayout(props: TextToolLayoutProps) {
  const [splitRatio, setSplitRatio] = useState(50)
  const [focusedPanel, setFocusedPanel] = useState<'input' | 'output' | null>(null)
  const editorGridRef = useRef<HTMLDivElement>(null)
  const draggingRef = useRef(false)
  const inputId = useId()
  const outputId = useId()

  const clampRatio = (value: number) => Math.min(75, Math.max(25, Math.round(value)))

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault()
      props.onRun()
    }
  }

  const updateRatioFromPointer = (clientX: number) => {
    const bounds = editorGridRef.current?.getBoundingClientRect()
    if (!bounds?.width) return
    setSplitRatio(clampRatio(((clientX - bounds.left) / bounds.width) * 100))
  }

  const onSplitterPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true
    event.currentTarget.setPointerCapture?.(event.pointerId)
    updateRatioFromPointer(event.clientX)
  }

  const onSplitterPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (draggingRef.current) updateRatioFromPointer(event.clientX)
  }

  const stopSplitterDrag = (event: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const onSplitterKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 2
    let nextRatio: number | undefined

    if (event.key === 'ArrowLeft') nextRatio = splitRatio - step
    if (event.key === 'ArrowRight') nextRatio = splitRatio + step
    if (event.key === 'Home') nextRatio = 25
    if (event.key === 'End') nextRatio = 75

    if (nextRatio !== undefined) {
      event.preventDefault()
      setSplitRatio(clampRatio(nextRatio))
    }
  }

  const togglePanelFocus = (panel: 'input' | 'output') => {
    setFocusedPanel((current) => (current === panel ? null : panel))
  }

  const panelFocusButton = (panel: 'input' | 'output') => {
    const isFocused = focusedPanel === panel
    const panelName = panel === 'input' ? '输入面板' : '输出面板'
    return (
      <button
        type="button"
        className="panel-icon-button"
        onClick={() => togglePanelFocus(panel)}
        aria-label={isFocused ? `恢复${panelName}双栏视图` : `放大${panelName}`}
        title={isFocused ? '恢复双栏视图' : '放大编辑区'}
      >
        {isFocused ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
      </button>
    )
  }

  return (
    <section className="tool-page text-tool-page">
      <header className="tool-header">
        <div className="tool-header-main">
          <h1>{props.title}</h1>
          <p className="tool-description">{props.description}</p>
        </div>
      </header>

      <div className="tool-toolbar">
        <div className="transform-actions" role="group" aria-label={`${props.title}操作`}>
          {props.actions.map((action, index) => {
            const isPrimary = action.label === props.shortcutLabel || (index === 0 && !props.actions.some((item) => item.label === props.shortcutLabel))
            return (
              <button
                type="button"
                className={isPrimary ? 'primary-button' : 'secondary-button'}
                data-active-action={isPrimary || undefined}
                key={action.label}
                onClick={action.onRun}
              >
                {action.label}
              </button>
            )
          })}
        </div>
        <div className="action-row">
          <button type="button" className="secondary-button" onClick={props.onExample}>示例</button>
          <button type="button" className="quiet-button" onClick={props.onClear}>清空</button>
          <span className="shortcut">
            <kbd className="kbd-key">⌘/Ctrl</kbd>
            <kbd className="kbd-key">↵</kbd>
            <span>{props.shortcutLabel}</span>
          </span>
        </div>
      </div>

      {props.error && (
        <div className="workspace-error" role="alert">
          <AlertCircle size={15} aria-hidden="true" />
          <span>{props.error}</span>
        </div>
      )}

      <div
        ref={editorGridRef}
        className="editor-grid"
        data-focused={focusedPanel ?? undefined}
        style={
          focusedPanel
            ? undefined
            : { gridTemplateColumns: `minmax(0, ${splitRatio}fr) 12px minmax(0, ${100 - splitRatio}fr)` }
        }
      >
        {focusedPanel !== 'output' && (
          <div className="editor-panel">
            <div className="editor-panel-header">
              <label htmlFor={inputId}>{props.inputLabel}</label>
              <div className="editor-panel-actions">
                <span className="character-count">{props.input.length.toLocaleString()} 字符</span>
                {panelFocusButton('input')}
              </div>
            </div>
            <textarea
              id={inputId}
              value={props.input}
              onChange={(event) => props.onInputChange(event.target.value)}
              onKeyDown={onKeyDown}
              placeholder="粘贴或输入内容…"
              spellCheck={false}
            />
          </div>
        )}

        {!focusedPanel && (
          <div
            className="editor-splitter"
            role="separator"
            aria-label="调整输入和输出宽度"
            aria-orientation="vertical"
            aria-valuemin={25}
            aria-valuemax={75}
            aria-valuenow={splitRatio}
            aria-valuetext={`输入 ${splitRatio}%，输出 ${100 - splitRatio}%`}
            tabIndex={0}
            onPointerDown={onSplitterPointerDown}
            onPointerMove={onSplitterPointerMove}
            onPointerUp={stopSplitterDrag}
            onPointerCancel={stopSplitterDrag}
            onDoubleClick={() => setSplitRatio(50)}
            onKeyDown={onSplitterKeyDown}
          >
            <span aria-hidden="true" />
          </div>
        )}

        {focusedPanel !== 'input' && (
          <div className="editor-panel editor-panel-output">
            <div className="editor-panel-header">
              <label htmlFor={outputId}>{props.outputLabel}</label>
              <div className="editor-panel-actions">
                <span className="character-count">{props.output.length.toLocaleString()} 字符</span>
                <CopyButton value={props.output} />
                {panelFocusButton('output')}
              </div>
            </div>
            <textarea
              id={outputId}
              value={props.output}
              readOnly
              placeholder="转换结果将显示在这里"
              spellCheck={false}
            />
          </div>
        )}
      </div>
    </section>
  )
}
