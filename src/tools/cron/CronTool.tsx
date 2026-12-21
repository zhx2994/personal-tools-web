import { AlertCircle, CalendarClock } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CopyButton } from '../../components/CopyButton'
import { useDraft } from '../../state/storage'
import {
  CRON_PRESETS,
  formatCronDate,
  parseCronExpression,
  type CronZone,
} from './cronTransform'

export function CronTool() {
  const [expression, setExpression] = useDraft('cron')
  const [zone, setZone] = useState<CronZone>('local')
  const effectiveExpression = expression || '30 9 * * 1-5'

  const parsedResult = useMemo(() => {
    if (!expression.trim()) return parseCronExpression(effectiveExpression)
    return parseCronExpression(expression)
  }, [expression, effectiveExpression])

  const parsed = parsedResult.ok ? parsedResult.value : null
  const error = !parsedResult.ok ? parsedResult.error.message : ''

  const upcomingRuns = useMemo(() => {
    if (!parsed) return []
    return parsed.nextRuns(10, new Date(), zone).map((date) => formatCronDate(date, zone))
  }, [parsed, zone])

  const copyPayload = parsed
    ? [
        `表达式：${parsed.normalized}`,
        `说明：${parsed.summary}`,
        '未来 10 次触发时间：',
        ...upcomingRuns.map((run, idx) => `${String(idx + 1).padStart(2, '0')}. ${run}`),
      ].join('\n')
    : ''

  return (
    <section className="tool-page cron-page">
      <header className="tool-header">
        <div className="tool-header-main">
          <h1>Cron 表达式</h1>
          <p className="tool-description">支持 5 段标准 Cron（分 时 日 月 周）与 6 段含秒表达式，实时翻译为中文并预览未来 10 次执行时间。</p>
        </div>
      </header>

      <div className="surface-card cron-input-card">
        <div className="cron-input-row">
          <label className="cron-main-field">
            <span>Cron 表达式</span>
            <input
              type="text"
              aria-label="Cron 表达式输入"
              value={expression}
              onChange={(event) => setExpression(event.target.value)}
              placeholder="例如 30 9 * * 1-5（留空默认预览工作日 09:30）"
              spellCheck={false}
            />
          </label>

          <label className="compact-field">
            <span>预览时区</span>
            <select
              aria-label="预览时区"
              value={zone}
              onChange={(event) => setZone(event.target.value as CronZone)}
            >
              <option value="local">本地时区</option>
              <option value="utc">UTC</option>
            </select>
          </label>

          <button
            type="button"
            className="quiet-button cron-clear-btn"
            onClick={() => setExpression('')}
          >
            重置默认
          </button>
        </div>

        <div className="cron-presets" role="group" aria-label="常用 Cron 模板">
          <span className="cron-presets-label">常用模板</span>
          {CRON_PRESETS.map((preset) => (
            <button
              key={preset.expression}
              type="button"
              className="recent-chip"
              onClick={() => setExpression(preset.expression)}
            >
              <span>{preset.label}</span>
              <code className="preset-code">{preset.expression}</code>
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="workspace-error section-gap" role="alert">
          <AlertCircle size={15} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {parsed && (
        <div className="cron-results">
          <div className="surface-card cron-summary-card">
            <div className="cron-summary-main">
              <div className="cron-summary-top">
                <CalendarClock size={18} aria-hidden="true" />
                <strong>{parsed.summary}</strong>
                <span className="mono-badge">
                  {parsed.mode === '6-field' ? '6 段含秒' : '5 段标准'}
                </span>
              </div>
              <code className="cron-normalized">{parsed.normalized}</code>
            </div>
            <CopyButton value={copyPayload} />
          </div>

          <div className="cron-fields-grid">
            {parsed.fields.map((field) => (
              <div className="surface-card cron-field-tile" key={field.name}>
                <span className="cron-field-name">{field.name}</span>
                <code className="cron-field-raw">{field.raw}</code>
                <small>{field.meaning}</small>
              </div>
            ))}
          </div>

          <div className="surface-card cron-runs-card">
            <div className="code-card-header">
              <h2>未来 10 次执行时间</h2>
              <span className="character-count">{zone === 'utc' ? 'UTC' : '本地时区'}</span>
            </div>
            {upcomingRuns.length > 0 ? (
              <ol className="cron-runs-list">
                {upcomingRuns.map((time, index) => (
                  <li className="cron-run-row" key={`${index}:${time}`}>
                    <span className="generated-index">{String(index + 1).padStart(2, '0')}</span>
                    <code>{time}</code>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="diff-empty">未来 8 年内未找到符合该规则的触发时间（例如 2 月 31 日）。</div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
