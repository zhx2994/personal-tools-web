import { CheckCircle2, FileUp, KeyRound, XCircle } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CopyButton } from '../../components/CopyButton'
import { useDraft } from '../../state/storage'
import { computeHashes, matchExpectedHash, type HashRow } from './hashTransform'

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function HashTool() {
  const [sourceMode, setSourceMode] = useState<'text' | 'file'>('text')
  const [textInput, setTextInput] = useDraft('hash')
  const [secretKey, setSecretKey] = useState('')
  const [uppercase, setUppercase] = useState(false)
  const [expectedHash, setExpectedHash] = useState('')
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number; bytes: Uint8Array } | null>(null)
  const [rows, setRows] = useState<HashRow[]>([])
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let cancelled = false
    const bytes =
      sourceMode === 'text'
        ? new TextEncoder().encode(textInput)
        : fileInfo?.bytes ?? null

    if (!bytes) {
      setRows([])
      setError('')
      return
    }

    computeHashes(bytes, { secretKey, uppercase })
      .then((computed) => {
        if (!cancelled) {
          setRows(computed)
          setError('')
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRows([])
          setError('当前浏览器不支持 Web Crypto 哈希计算。')
        }
      })

    return () => {
      cancelled = true
    }
  }, [sourceMode, textInput, fileInfo, secretKey, uppercase])

  const verification = useMemo(() => matchExpectedHash(expectedHash, rows), [expectedHash, rows])

  const onFileSelect = async (file: File | undefined) => {
    if (!file) return
    const buffer = await file.arrayBuffer()
    setFileInfo({ name: file.name, size: file.size, bytes: new Uint8Array(buffer) })
  }

  return (
    <section className="tool-page hash-page">
      <header className="tool-header">
        <div className="tool-header-main">
          <h1>哈希 & HMAC</h1>
          <p className="tool-description">基于浏览器原生加密接口实时计算 MD5 与 SHA 系列摘要，支持 HMAC 密钥及本地文件校验。</p>
        </div>
      </header>

      <div className="surface-card hash-input-card">
        <div className="card-toolbar">
          <div className="segmented" role="group" aria-label="摘要输入来源">
            <button
              type="button"
              aria-pressed={sourceMode === 'text'}
              data-active={sourceMode === 'text'}
              onClick={() => setSourceMode('text')}
            >
              文本输入
            </button>
            <button
              type="button"
              aria-pressed={sourceMode === 'file'}
              data-active={sourceMode === 'file'}
              onClick={() => setSourceMode('file')}
            >
              本地文件
            </button>
          </div>

          <div className="action-row">
            <button
              type="button"
              className="secondary-button"
              aria-pressed={uppercase}
              onClick={() => setUppercase((prev) => !prev)}
            >
              {uppercase ? '输出：大写 HEX' : '输出：小写 hex'}
            </button>
            {sourceMode === 'text' && (
              <button
                type="button"
                className="secondary-button"
                onClick={() => setTextInput('个人工具箱 local-only hash demo')}
              >
                示例
              </button>
            )}
            <button
              type="button"
              className="quiet-button"
              onClick={() => {
                setTextInput('')
                setSecretKey('')
                setExpectedHash('')
                setFileInfo(null)
                if (fileInputRef.current) fileInputRef.current.value = ''
              }}
            >
              清空
            </button>
          </div>
        </div>

        {sourceMode === 'text' ? (
          <textarea
            className="code-textarea hash-textarea"
            aria-label="待计算文本"
            rows={4}
            value={textInput}
            onChange={(event) => setTextInput(event.target.value)}
            placeholder="输入或粘贴文本，实时生成 MD5 / SHA-1 / SHA-256 / SHA-384 / SHA-512…"
            spellCheck={false}
          />
        ) : (
          <label className="file-dropzone">
            <input
              ref={fileInputRef}
              type="file"
              aria-label="选择本地文件"
              onChange={(event) => void onFileSelect(event.target.files?.[0])}
            />
            <FileUp size={20} aria-hidden="true" />
            {fileInfo ? (
              <div className="file-dropzone-text">
                <strong>{fileInfo.name}</strong>
                <span>{formatFileSize(fileInfo.size)} · 仅在浏览器内存中读取</span>
              </div>
            ) : (
              <div className="file-dropzone-text">
                <strong>点击选择本地文件计算哈希</strong>
                <span>文件不会上传到任何服务器</span>
              </div>
            )}
          </label>
        )}

        <div className="hash-extra-fields">
          <label className="inline-field">
            <span>
              <KeyRound size={13} aria-hidden="true" />
              HMAC 密钥（可选）
            </span>
            <input
              type="text"
              aria-label="HMAC 密钥"
              value={secretKey}
              onChange={(event) => setSecretKey(event.target.value)}
              placeholder="留空计算常规哈希；输入密钥自动切换为 HMAC 模式"
              spellCheck={false}
            />
          </label>

          <label className="inline-field">
            <span>期望哈希校验（可选）</span>
            <input
              type="text"
              aria-label="期望哈希比对"
              value={expectedHash}
              onChange={(event) => setExpectedHash(event.target.value)}
              placeholder="粘贴期望值，自动核对是否与下方任一算法一致"
              spellCheck={false}
            />
          </label>
        </div>

        {verification && (
          <div
            className="hash-verify-banner"
            data-matched={verification.matched}
            role="status"
          >
            {verification.matched ? (
              <>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>校验通过：与 {verification.label} 结果完全一致</span>
              </>
            ) : (
              <>
                <XCircle size={16} aria-hidden="true" />
                <span>校验未通过：与当前计算出的所有哈希结果均不一致</span>
              </>
            )}
          </div>
        )}
      </div>

      {error && (
        <div className="workspace-error section-gap" role="alert">
          <span>{error}</span>
        </div>
      )}

      {rows.length > 0 && (
        <div className="surface-card hash-results-card">
          <div className="code-card-header">
            <h2>{secretKey ? 'HMAC 计算结果' : '摘要结果'}</h2>
            <span className="character-count">
              {sourceMode === 'text'
                ? `${new TextEncoder().encode(textInput).length.toLocaleString()} 字节`
                : fileInfo
                  ? formatFileSize(fileInfo.size)
                  : ''}
            </span>
          </div>
          <div className="hash-list">
            {rows.map((row) => {
              const isMatch = verification?.matched && verification.label === row.label
              return (
                <div className="hash-row" key={row.label} data-matched={isMatch || undefined}>
                  <span className="hash-algo-badge">{row.label}</span>
                  <code className="hash-hex-value">{row.hex}</code>
                  <CopyButton value={row.hex} />
                </div>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}
