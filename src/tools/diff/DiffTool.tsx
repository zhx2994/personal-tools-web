import { AlertCircle, ArrowLeftRight, Braces, CheckCircle2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CopyButton } from '../../components/CopyButton'
import { useStoredDraft } from '../../state/storage'
import { computeLineDiff, filterChangesOnly } from './diffTransform'

interface DiffDraft {
  left: string
  right: string
}

const EMPTY_DRAFT: DiffDraft = { left: '', right: '' }

const SAMPLE_LEFT = `{
  "service": "personal-tools",
  "port": 4173,
  "cache": false,
  "features": ["json", "base64", "url"]
}`

const SAMPLE_RIGHT = `{
  "service": "personal-tools",
  "port": 443,
  "cache": true,
  "features": ["json", "base64", "url", "jwt", "diff"]
}`

export function DiffTool() {
  const [draft, setDraft] = useStoredDraft<DiffDraft>(
    'diff',
    EMPTY_DRAFT,
    (raw) => ({ ...EMPTY_DRAFT, ...JSON.parse(raw) }),
    (value) => (value.left || value.right ? JSON.stringify(value) : ''),
    { skipInitialWrite: true },
  )
  const [ignoreTrailingSpace, setIgnoreTrailingSpace] = useState(false)
  const [ignoreCase, setIgnoreCase] = useState(false)
  const [changesOnly, setChangesOnly] = useState(false)
  const [notice, setNotice] = useState('')

  const diff = useMemo(
    () => computeLineDiff(draft.left, draft.right, { ignoreTrailingSpace, ignoreCase }),
    [draft.left, draft.right, ignoreTrailingSpace, ignoreCase],
  )

  const displayItems = useMemo(
    () => (changesOnly ? filterChangesOnly(diff.lines, 2) : diff.lines),
    [changesOnly, diff.lines],
  )

  const formatBothJson = () => {
    let formattedAny = false
    let nextLeft = draft.left
    let nextRight = draft.right
    try {
      if (draft.left.trim()) {
        nextLeft = JSON.stringify(JSON.parse(draft.left), null, 2)
        formattedAny = true
      }
    } catch {
      // Leave invalid side untouched
    }
    try {
      if (draft.right.trim()) {
        nextRight = JSON.stringify(JSON.parse(draft.right), null, 2)
        formattedAny = true
      }
    } catch {
      // Leave invalid side untouched
    }

    if (formattedAny) {
      setDraft({ left: nextLeft, right: nextRight })
      setNotice('')
    } else {
      setNotice('两侧均不是合法 JSON，无法自动格式化。')
    }
  }

  const hasContent = draft.left.length > 0 || draft.right.length > 0
  const isIdentical = hasContent && diff.stats.added === 0 && diff.stats.removed === 0

  return (
    <section className="tool-page diff-page">
      <header className="tool-header">
        <div className="tool-header-main">
          <h1>文本对比</h1>
          <p className="tool-description">纯本地逐行对比两段文本、配置或 JSON 差异，支持仅看变更与复制 Unified Diff。</p>
        </div>
      </header>

      <div className="tool-toolbar">
        <div className="transform-actions">
          <button type="button" className="secondary-button" onClick={formatBothJson}>
            <Braces size={15} />
            格式化两侧 JSON
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setDraft({ left: draft.right, right: draft.left })
              setNotice('')
            }}
          >
            <ArrowLeftRight size={15} />
            交换左右
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setDraft({ left: SAMPLE_LEFT, right: SAMPLE_RIGHT })
              setNotice('')
            }}
          >
            示例
          </button>
          <button
            type="button"
            className="quiet-button"
            onClick={() => {
              setDraft(EMPTY_DRAFT)
              setNotice('')
            }}
          >
            清空
          </button>
        </div>

        <div className="checkbox-row">
          <label className="check-pill">
            <input
              type="checkbox"
              checked={ignoreTrailingSpace}
              onChange={(event) => setIgnoreTrailingSpace(event.target.checked)}
            />
            <span>忽略行尾空白</span>
          </label>
          <label className="check-pill">
            <input
              type="checkbox"
              checked={ignoreCase}
              onChange={(event) => setIgnoreCase(event.target.checked)}
            />
            <span>忽略大小写</span>
          </label>
          <label className="check-pill">
            <input
              type="checkbox"
              checked={changesOnly}
              onChange={(event) => setChangesOnly(event.target.checked)}
            />
            <span>仅看差异行</span>
          </label>
        </div>
      </div>

      {notice && (
        <div className="workspace-error" role="alert">
          <AlertCircle size={15} aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      <div className="diff-inputs">
        <div className="editor-panel diff-input-panel">
          <div className="editor-panel-header">
            <label htmlFor="diff-left">原始文本（旧）</label>
            <span className="character-count">
              {draft.left ? draft.left.split(/\r?\n/).length : 0} 行 · {draft.left.length.toLocaleString()} 字符
            </span>
          </div>
          <textarea
            id="diff-left"
            aria-label="原始文本"
            value={draft.left}
            onChange={(event) => setDraft({ ...draft, left: event.target.value })}
            placeholder="粘贴修改前的文本或配置…"
            spellCheck={false}
          />
        </div>

        <div className="editor-panel diff-input-panel">
          <div className="editor-panel-header">
            <label htmlFor="diff-right">对比文本（新）</label>
            <span className="character-count">
              {draft.right ? draft.right.split(/\r?\n/).length : 0} 行 · {draft.right.length.toLocaleString()} 字符
            </span>
          </div>
          <textarea
            id="diff-right"
            aria-label="对比文本"
            value={draft.right}
            onChange={(event) => setDraft({ ...draft, right: event.target.value })}
            placeholder="粘贴修改后的文本或配置…"
            spellCheck={false}
          />
        </div>
      </div>

      <div className="surface-card diff-output-card">
        <div className="code-card-header diff-output-header">
          <div className="diff-stats" aria-live="polite">
            {isIdentical ? (
              <span className="diff-stat-pill" data-kind="same">
                <CheckCircle2 size={14} aria-hidden="true" />
                两段文本完全一致
              </span>
            ) : (
              <>
                <span className="diff-stat-pill" data-kind="added">+{diff.stats.added} 新增</span>
                <span className="diff-stat-pill" data-kind="removed">-{diff.stats.removed} 删除</span>
                <span className="diff-stat-pill" data-kind="unchanged">{diff.stats.unchanged} 行未变</span>
              </>
            )}
          </div>
          <CopyButton value={diff.unifiedText} />
        </div>

        {!hasContent ? (
          <div className="diff-empty">在上方输入或粘贴两段文本，下方将实时高亮逐行差异。</div>
        ) : displayItems.length === 0 ? (
          <div className="diff-empty">没有检测到差异行。</div>
        ) : (
          <div className="diff-lines" role="region" aria-label="差异对比结果">
            {displayItems.map((item, index) => {
              if (item.type === 'separator') {
                return (
                  <div className="diff-separator-row" key={`sep-${index}`}>
                    ··· 已折叠 {item.skippedCount} 行相同内容 ···
                  </div>
                )
              }
              const prefix = item.type === 'added' ? '+' : item.type === 'removed' ? '-' : ' '
              return (
                <div className="diff-line" data-type={item.type} key={`line-${index}`}>
                  <span className="diff-ln">{item.oldLine ?? ''}</span>
                  <span className="diff-ln">{item.newLine ?? ''}</span>
                  <span className="diff-sign" aria-hidden="true">{prefix}</span>
                  <span className="diff-text">{item.content || ' '}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
