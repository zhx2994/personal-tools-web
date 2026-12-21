import { AlertCircle, Clock3, RefreshCw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { CopyButton } from '../../components/CopyButton'
import { useStoredDraft } from '../../state/storage'
import {
  dateTimeToTimestamp,
  describeTimeZone,
  formatForZone,
  timestampToDate,
  type TimeZoneMode,
  type TimestampResult,
  type TimestampUnit,
} from './timestampTransform'

function localDateTimeValue(date = new Date()) {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

interface TimestampDraft {
  mode: 'timestamp' | 'date'
  timestamp: string
  dateTime: string
  unit: TimestampUnit
  zone: TimeZoneMode
}

export function TimestampTool() {
  const initialDraft = useMemo<TimestampDraft>(() => ({
    mode: 'timestamp',
    timestamp: String(Math.trunc(Date.now() / 1000)),
    dateTime: localDateTimeValue(),
    unit: 'auto',
    zone: 'utc',
  }), [])
  const [draft, setDraft] = useStoredDraft<TimestampDraft>(
    'timestamp',
    initialDraft,
    (raw) => ({ ...initialDraft, ...JSON.parse(raw) }),
    JSON.stringify,
    { skipInitialWrite: true },
  )
  const [result, setResult] = useState<TimestampResult | null>(null)
  const [error, setError] = useState('')
  const [now, setNow] = useState(Date.now())
  const detectedZone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, [])
  const { mode, timestamp, dateTime, unit, zone } = draft
  const currentIso = new Date(now).toISOString()
  const currentUnixSeconds = Math.trunc(now / 1000)
  const resultZone = result ? describeTimeZone(result.iso, zone) : ''

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const run = () => {
    const next = mode === 'timestamp' ? timestampToDate(timestamp, unit) : dateTimeToTimestamp(dateTime, zone)
    if (next.ok) {
      setResult(next.value)
      setError('')
    } else {
      setError(next.error.message)
    }
  }

  const useNow = () => {
    setDraft({
      ...draft,
      timestamp: String(Math.trunc(Date.now() / 1000)),
      dateTime: localDateTimeValue(),
    })
    setResult(null)
    setError('')
  }

  return (
    <section className="tool-page timestamp-page">
      <header className="tool-header">
        <div className="tool-header-main">
          <h1>时间戳</h1>
          <p className="tool-description">在秒、毫秒和明确时区的日期时间之间双向转换。</p>
        </div>
      </header>

      <div className="clock-strip">
        <p className="current-time">
          当前时间：{formatForZone(currentIso, zone)} · 时区：{describeTimeZone(currentIso, zone)}
        </p>
        <span className="clock-unix" aria-label="当前秒级时间戳">
          UNIX {currentUnixSeconds}
        </span>
      </div>

      <div
        className="timestamp-card"
        onKeyDown={(event) => {
          if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
            event.preventDefault()
            run()
          }
        }}
      >
        <div className="timestamp-card-top">
          <div className="segmented" role="group" aria-label="时间转换方向">
            <button
              type="button"
              aria-pressed={mode === 'timestamp'}
              data-active={mode === 'timestamp'}
              onClick={() => setDraft({ ...draft, mode: 'timestamp' })}
            >
              时间戳 → 日期
            </button>
            <button
              type="button"
              aria-pressed={mode === 'date'}
              data-active={mode === 'date'}
              onClick={() => setDraft({ ...draft, mode: 'date' })}
            >
              日期 → 时间戳
            </button>
          </div>
          <span className="shortcut">
            <kbd className="kbd-key">⌘/Ctrl</kbd>
            <kbd className="kbd-key">↵</kbd>
            <span>转换</span>
          </span>
        </div>

        <div className="timestamp-fields">
          {mode === 'timestamp' ? (
            <>
              <label>
                <span>时间戳</span>
                <input
                  aria-label="时间戳输入"
                  value={timestamp}
                  onChange={(event) => setDraft({ ...draft, timestamp: event.target.value })}
                  inputMode="numeric"
                  placeholder="例如 1704067200"
                />
              </label>
              <label>
                <span>单位</span>
                <select
                  value={unit}
                  onChange={(event) => setDraft({ ...draft, unit: event.target.value as TimestampUnit })}
                >
                  <option value="auto">自动（10 位秒 / 13 位毫秒）</option>
                  <option value="seconds">秒</option>
                  <option value="milliseconds">毫秒</option>
                </select>
              </label>
            </>
          ) : (
            <label>
              <span>日期与时间</span>
              <input
                aria-label="日期时间输入"
                type="datetime-local"
                step="1"
                value={dateTime}
                onChange={(event) => setDraft({ ...draft, dateTime: event.target.value })}
              />
            </label>
          )}
          <label>
            <span>显示时区</span>
            <select
              value={zone}
              onChange={(event) => setDraft({ ...draft, zone: event.target.value as TimeZoneMode })}
            >
              <option value="utc">UTC</option>
              <option value="local">本地：{detectedZone}</option>
            </select>
          </label>
        </div>

        <div className="action-row timestamp-actions">
          <button type="button" className="primary-button" onClick={run}>
            转换{mode === 'timestamp' ? '时间戳' : '日期'}
          </button>
          <CopyButton
            value={
              result
                ? `${formatForZone(result.iso, zone)}\n${result.seconds} 秒\n${result.milliseconds} 毫秒\n时区：${resultZone}`
                : ''
            }
          />
          <button type="button" className="secondary-button" onClick={useNow}>
            <RefreshCw size={15} />
            使用当前时间
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() => setDraft({ ...draft, timestamp: '1704067200', dateTime: '2024-01-01T00:00:00' })}
          >
            示例
          </button>
          <button
            type="button"
            className="quiet-button"
            onClick={() => {
              setDraft({ ...initialDraft, timestamp: '', dateTime: '' })
              setResult(null)
              setError('')
            }}
          >
            清空
          </button>
        </div>

        {error && (
          <div className="workspace-error timestamp-error" role="alert">
            <AlertCircle size={15} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="timestamp-result" aria-live="polite">
            <div className="timestamp-result-primary">
              <Clock3 size={18} aria-hidden="true" />
              <strong>{formatForZone(result.iso, zone)}</strong>
            </div>
            <div className="timestamp-result-grid">
              <div className="timestamp-metric">
                <small>秒级时间戳</small>
                <span>{result.seconds} 秒</span>
              </div>
              <div className="timestamp-metric">
                <small>毫秒级时间戳</small>
                <span>{result.milliseconds} 毫秒</span>
              </div>
              <div className="timestamp-metric">
                <small>有效时区</small>
                <span>时区：{resultZone}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
