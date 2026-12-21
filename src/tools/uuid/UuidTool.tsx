import { AlertCircle, Check, Copy, RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { CopyButton } from '../../components/CopyButton'
import {
  clampBatchCount,
  generatePassword,
  generateSecret,
  generateUuidV4,
  generateUuidV7,
} from './uuidTransform'

type GeneratorMode = 'uuid-v4' | 'uuid-v7' | 'password' | 'secret'

export function UuidTool() {
  const [mode, setMode] = useState<GeneratorMode>('uuid-v4')
  const [count, setCount] = useState(5)

  // UUID options
  const [uuidUppercase, setUuidUppercase] = useState(false)
  const [uuidNoHyphens, setUuidNoHyphens] = useState(false)

  // Password options
  const [pwdLength, setPwdLength] = useState(20)
  const [pwdLower, setPwdLower] = useState(true)
  const [pwdUpper, setPwdUpper] = useState(true)
  const [pwdDigits, setPwdDigits] = useState(true)
  const [pwdSymbols, setPwdSymbols] = useState(true)
  const [pwdNoAmbiguous, setPwdNoAmbiguous] = useState(true)

  // Secret options
  const [secretBytes, setSecretBytes] = useState(32)
  const [secretEncoding, setSecretEncoding] = useState<'base64url' | 'hex'>('base64url')
  const [secretPrefix, setSecretPrefix] = useState('sk_')

  const [items, setItems] = useState<string[]>([])
  const [error, setError] = useState('')
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  const regenerate = useCallback(() => {
    const safeCount = clampBatchCount(count)
    const next: string[] = []
    if (mode === 'uuid-v4') {
      for (let i = 0; i < safeCount; i += 1) {
        next.push(generateUuidV4({ uppercase: uuidUppercase, noHyphens: uuidNoHyphens }))
      }
      setItems(next)
      setError('')
      return
    }
    if (mode === 'uuid-v7') {
      const baseNow = Date.now()
      for (let i = 0; i < safeCount; i += 1) {
        next.push(generateUuidV7(baseNow + i, { uppercase: uuidUppercase, noHyphens: uuidNoHyphens }))
      }
      setItems(next)
      setError('')
      return
    }
    if (mode === 'password') {
      for (let i = 0; i < safeCount; i += 1) {
        const res = generatePassword({
          length: pwdLength,
          lowercase: pwdLower,
          uppercase: pwdUpper,
          digits: pwdDigits,
          symbols: pwdSymbols,
          excludeAmbiguous: pwdNoAmbiguous,
        })
        if (!res.ok) {
          setItems([])
          setError(res.error.message)
          return
        }
        next.push(res.value)
      }
      setItems(next)
      setError('')
      return
    }

    for (let i = 0; i < safeCount; i += 1) {
      const res = generateSecret({
        byteLength: secretBytes,
        encoding: secretEncoding,
        prefix: secretPrefix,
      })
      if (!res.ok) {
        setItems([])
        setError(res.error.message)
        return
      }
      next.push(res.value)
    }
    setItems(next)
    setError('')
  }, [
    mode,
    count,
    uuidUppercase,
    uuidNoHyphens,
    pwdLength,
    pwdLower,
    pwdUpper,
    pwdDigits,
    pwdSymbols,
    pwdNoAmbiguous,
    secretBytes,
    secretEncoding,
    secretPrefix,
  ])

  useEffect(() => {
    regenerate()
  }, [regenerate])

  const copySingle = async (value: string, index: number) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex((current) => (current === index ? null : current)), 1400)
    } catch {
      // Clipboard denied silently falls back to manual selection
    }
  }

  return (
    <section className="tool-page uuid-page">
      <header className="tool-header">
        <div className="tool-header-main">
          <h1>UUID & 随机密钥</h1>
          <p className="tool-description">基于浏览器密码学随机数接口（CSPRNG）本地生成 UUID v4/v7、强密码与 API Secret。</p>
        </div>
      </header>

      <div className="surface-card uuid-config-card">
        <div className="card-toolbar">
          <div className="segmented" role="group" aria-label="生成类型">
            <button
              type="button"
              aria-pressed={mode === 'uuid-v4'}
              data-active={mode === 'uuid-v4'}
              onClick={() => setMode('uuid-v4')}
            >
              UUID v4
            </button>
            <button
              type="button"
              aria-pressed={mode === 'uuid-v7'}
              data-active={mode === 'uuid-v7'}
              onClick={() => setMode('uuid-v7')}
            >
              UUID v7
            </button>
            <button
              type="button"
              aria-pressed={mode === 'password'}
              data-active={mode === 'password'}
              onClick={() => setMode('password')}
            >
              随机密码
            </button>
            <button
              type="button"
              aria-pressed={mode === 'secret'}
              data-active={mode === 'secret'}
              onClick={() => setMode('secret')}
            >
              API 密钥
            </button>
          </div>

          <div className="action-row">
            <button type="button" className="primary-button" onClick={regenerate}>
              <RefreshCw size={15} />
              重新生成
            </button>
            <CopyButton value={items.join('\n')} />
          </div>
        </div>

        <div className="generator-controls">
          <label className="compact-field">
            <span>生成数量</span>
            <select
              aria-label="生成数量"
              value={count}
              onChange={(event) => setCount(Number(event.target.value))}
            >
              <option value={1}>1 个</option>
              <option value={5}>5 个</option>
              <option value={10}>10 个</option>
              <option value={20}>20 个</option>
            </select>
          </label>

          {(mode === 'uuid-v4' || mode === 'uuid-v7') && (
            <div className="checkbox-row">
              <label className="check-pill">
                <input
                  type="checkbox"
                  checked={uuidUppercase}
                  onChange={(event) => setUuidUppercase(event.target.checked)}
                />
                <span>大写字母</span>
              </label>
              <label className="check-pill">
                <input
                  type="checkbox"
                  checked={uuidNoHyphens}
                  onChange={(event) => setUuidNoHyphens(event.target.checked)}
                />
                <span>去除连字符 (-)</span>
              </label>
            </div>
          )}

          {mode === 'password' && (
            <>
              <label className="compact-field">
                <span>密码长度（{pwdLength}）</span>
                <input
                  type="number"
                  aria-label="密码长度"
                  min={4}
                  max={128}
                  value={pwdLength}
                  onChange={(event) => setPwdLength(Number(event.target.value))}
                />
              </label>
              <div className="checkbox-row">
                <label className="check-pill">
                  <input type="checkbox" checked={pwdLower} onChange={(e) => setPwdLower(e.target.checked)} />
                  <span>小写 a-z</span>
                </label>
                <label className="check-pill">
                  <input type="checkbox" checked={pwdUpper} onChange={(e) => setPwdUpper(e.target.checked)} />
                  <span>大写 A-Z</span>
                </label>
                <label className="check-pill">
                  <input type="checkbox" checked={pwdDigits} onChange={(e) => setPwdDigits(e.target.checked)} />
                  <span>数字 0-9</span>
                </label>
                <label className="check-pill">
                  <input type="checkbox" checked={pwdSymbols} onChange={(e) => setPwdSymbols(e.target.checked)} />
                  <span>特殊符号</span>
                </label>
                <label className="check-pill">
                  <input
                    type="checkbox"
                    checked={pwdNoAmbiguous}
                    onChange={(e) => setPwdNoAmbiguous(e.target.checked)}
                  />
                  <span>排除易混淆 (0O1lI)</span>
                </label>
              </div>
            </>
          )}

          {mode === 'secret' && (
            <>
              <label className="compact-field">
                <span>随机字节数</span>
                <select
                  aria-label="随机字节数"
                  value={secretBytes}
                  onChange={(event) => setSecretBytes(Number(event.target.value))}
                >
                  <option value={16}>16 字节 (128-bit)</option>
                  <option value={32}>32 字节 (256-bit)</option>
                  <option value={48}>48 字节 (384-bit)</option>
                  <option value={64}>64 字节 (512-bit)</option>
                </select>
              </label>
              <label className="compact-field">
                <span>编码格式</span>
                <select
                  aria-label="编码格式"
                  value={secretEncoding}
                  onChange={(event) => setSecretEncoding(event.target.value as 'base64url' | 'hex')}
                >
                  <option value="base64url">Base64URL</option>
                  <option value="hex">Hex 十六进制</option>
                </select>
              </label>
              <label className="compact-field">
                <span>前缀（可选）</span>
                <input
                  type="text"
                  aria-label="密钥前缀"
                  value={secretPrefix}
                  onChange={(event) => setSecretPrefix(event.target.value)}
                  placeholder="例如 sk_"
                />
              </label>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="workspace-error section-gap" role="alert">
          <AlertCircle size={15} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {items.length > 0 && (
        <div className="surface-card generated-card">
          <div className="code-card-header">
            <h2>生成结果</h2>
            <span className="character-count">共 {items.length} 条</span>
          </div>
          <ol className="generated-list">
            {items.map((item, index) => (
              <li className="generated-row" key={`${index}:${item}`}>
                <span className="generated-index">{String(index + 1).padStart(2, '0')}</span>
                <code className="generated-value">{item}</code>
                <button
                  type="button"
                  className="panel-icon-button"
                  aria-label={`复制第 ${index + 1} 项`}
                  title="复制此项"
                  onClick={() => void copySingle(item, index)}
                >
                  {copiedIndex === index ? <Check size={15} /> : <Copy size={15} />}
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  )
}
