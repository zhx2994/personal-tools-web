import { AlertCircle, CheckCircle2, Clock3, ShieldAlert, ShieldCheck } from 'lucide-react'
import { useMemo } from 'react'
import { CopyButton } from '../../components/CopyButton'
import { useDraft } from '../../state/storage'
import { createSampleJwt, decodeJwt } from './jwtTransform'

export function JwtTool() {
  const [input, setInput] = useDraft('jwt')
  const decodedResult = useMemo(() => {
    if (!input.trim()) return null
    return decodeJwt(input)
  }, [input])

  const decoded = decodedResult?.ok ? decodedResult.value : null
  const error = decodedResult && !decodedResult.ok ? decodedResult.error.message : ''

  return (
    <section className="tool-page jwt-page">
      <header className="tool-header">
        <div className="tool-header-main">
          <h1>JWT 解析</h1>
          <p className="tool-description">纯本地解码 Header、Payload 与过期状态；自动忽略 Bearer 前缀，Token 不离开当前浏览器。</p>
        </div>
      </header>

      <div className="surface-card">
        <div className="card-toolbar">
          <label htmlFor="jwt-token-input" className="card-field-label">
            JWT Token
          </label>
          <div className="action-row">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setInput(createSampleJwt())}
            >
              示例
            </button>
            <button
              type="button"
              className="quiet-button"
              onClick={() => setInput('')}
            >
              清空
            </button>
          </div>
        </div>
        <textarea
          id="jwt-token-input"
          className="code-textarea jwt-input"
          aria-label="JWT Token 输入"
          rows={4}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="粘贴 eyJ... 开头的 JWT（支持直接粘贴 Authorization: Bearer xxx 中的 Bearer xxx）"
          spellCheck={false}
        />
      </div>

      {error && (
        <div className="workspace-error section-gap" role="alert">
          <AlertCircle size={15} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {decoded && (
        <div className="jwt-results">
          <div className="jwt-status-bar" data-status={decoded.expiry.status}>
            <div className="jwt-status-main">
              {decoded.expiry.status === 'valid' ? (
                <CheckCircle2 size={17} aria-hidden="true" />
              ) : decoded.expiry.status === 'expired' ? (
                <ShieldAlert size={17} aria-hidden="true" />
              ) : (
                <Clock3 size={17} aria-hidden="true" />
              )}
              <strong>{decoded.expiry.summary}</strong>
            </div>
            <div className="jwt-badges">
              <span className="mono-badge">ALG {decoded.algorithm}</span>
              <span className="mono-badge">TYP {decoded.type}</span>
            </div>
          </div>

          <div className="jwt-json-grid">
            <div className="surface-card code-card">
              <div className="code-card-header">
                <h2>Header</h2>
                <CopyButton value={decoded.headerJson} />
              </div>
              <pre className="code-block" aria-label="JWT Header JSON">{decoded.headerJson}</pre>
            </div>

            <div className="surface-card code-card">
              <div className="code-card-header">
                <h2>Payload</h2>
                <CopyButton value={decoded.payloadJson} />
              </div>
              <pre className="code-block" aria-label="JWT Payload JSON">{decoded.payloadJson}</pre>
            </div>
          </div>

          {decoded.claims.length > 0 && (
            <div className="surface-card claims-card">
              <div className="code-card-header">
                <h2>关键声明解读</h2>
              </div>
              <div className="claims-list">
                {decoded.claims.map((claim) => (
                  <div className="claim-row" key={claim.key}>
                    <span className="claim-label">{claim.label}</span>
                    <div className="claim-value">
                      <code>{claim.raw}</code>
                      {claim.formatted && <small>{claim.formatted}</small>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="surface-card signature-card">
            <div className="code-card-header">
              <h2>Signature（Base64URL）</h2>
              <CopyButton value={decoded.signature} />
            </div>
            <p className="signature-raw">{decoded.signature || '（无签名段）'}</p>
            <p className="signature-note">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>仅在本地解码结构并检查时间戳，不上传且不校验服务端密钥签名。</span>
            </p>
          </div>
        </div>
      )}
    </section>
  )
}
