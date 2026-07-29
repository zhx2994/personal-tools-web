# Personal Tools Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local-first personal tools SPA with JSON, Base64, URL-component, and timestamp conversion, ready for static deployment behind the user's existing Nginx and domain.

**Architecture:** Use a Vite + React + TypeScript static SPA. Keep each conversion in a pure, tested module returning a shared success/error type; keep navigation, browser drafts, and presentation in separate modules. Use hash routing so tool links remain shareable without requiring server-side routing.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, React Testing Library, Playwright, Lucide React, CSS, Nginx

---

## Trellis execution gate

Before Task 1, obtain the user's explicit consent to create a Trellis task. Create one complex task for the complete first version, persist the approved requirements as `prd.md`, the approved architecture as `design.md`, and this checklist as `implement.md`. Ask for artifact review, then run `task.py start` exactly once. Inline execution must load `trellis-before-dev` before editing; delegated execution must follow the active-task context contract. Do not start implementation while the Trellis task remains in planning status.

## File map

Create or modify the following files:

- `package.json` — dependencies and development, test, build, and end-to-end scripts.
- `tsconfig.json` — strict TypeScript configuration.
- `vite.config.ts` — React and Vitest configuration.
- `playwright.config.ts` — production-like browser verification.
- `index.html` — application document metadata and root node.
- `src/main.tsx` — React entry point.
- `src/App.tsx` — application composition, tool selection, and global clearing.
- `src/styles.css` — visual system, responsive behavior, focus states, and reduced motion.
- `src/domain/result.ts` — shared transform success and error contract.
- `src/state/hashTool.ts` — hash parsing and active-tool hook.
- `src/state/storage.ts` — draft persistence and local-data cleanup.
- `src/components/AppShell.tsx` — desktop sidebar and mobile tool picker.
- `src/components/TextToolLayout.tsx` — shared input, output, actions, and feedback UI.
- `src/components/CopyButton.tsx` — accessible clipboard action.
- `src/components/ErrorBoundary.tsx` — application-level recovery UI.
- `src/tools/registry.ts` — the single tool registry used by navigation and content rendering.
- `src/tools/json/jsonTransform.ts` — JSON formatting, minifying, and validation.
- `src/tools/json/JsonTool.tsx` — JSON tool UI.
- `src/tools/base64/base64Transform.ts` — UTF-8 Base64 conversion.
- `src/tools/base64/Base64Tool.tsx` — Base64 tool UI.
- `src/tools/url/urlTransform.ts` — URL-component conversion.
- `src/tools/url/UrlTool.tsx` — URL tool UI.
- `src/tools/timestamp/timestampTransform.ts` — timestamp and date-time conversion.
- `src/tools/timestamp/TimestampTool.tsx` — timestamp tool UI.
- `src/test/setup.ts` — DOM assertion and browser API setup.
- `src/**/*.test.ts` and `src/**/*.test.tsx` — unit and component tests colocated with source.
- `tests/e2e/tools.spec.ts` — browser-level critical flow and privacy verification.
- `nginx/personal-tools.conf` — deployable static-site Nginx example.
- `README.md` — local development, build, upload, Nginx, privacy, and extension instructions.

## Task 1: Bootstrap a tested Vite React application

**Files:**

- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/test/setup.ts`
- Create: `src/App.test.tsx`
- Create: `src/App.tsx`
- Create: `src/main.tsx`
- Create: `src/styles.css`

- [ ] **Step 1: Create the package manifest**

Create `package.json`:

```json
{
  "name": "personal-tools",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "test": "vitest",
    "test:run": "vitest run",
    "test:e2e": "playwright test",
    "typecheck": "tsc --noEmit",
    "build": "npm run typecheck && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "lucide-react": "^0.468.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@playwright/test": "^1.49.1",
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.1.0",
    "@testing-library/user-event": "^14.5.2",
    "@types/node": "^22.10.2",
    "@types/react": "^19.0.3",
    "@types/react-dom": "^19.0.2",
    "@vitejs/plugin-react": "^4.3.4",
    "jsdom": "^25.0.1",
    "typescript": "^5.7.2",
    "vite": "^5.4.11",
    "vitest": "^2.1.8"
  }
}
```

- [ ] **Step 2: Install the locked dependency tree**

Run:

```bash
npm install
```

Expected: `package-lock.json` is created and installation exits with status 0.

- [ ] **Step 3: Configure TypeScript, Vite, and the DOM test environment**

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": ["src", "vite.config.ts", "playwright.config.ts", "tests"]
}
```

Create `vite.config.ts`:

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
  },
})
```

Create `src/test/setup.ts`:

```ts
import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'

Object.assign(navigator, {
  clipboard: {
    writeText: vi.fn().mockResolvedValue(undefined),
  },
})
```

- [ ] **Step 4: Write the first failing application test**

Create `src/App.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { App } from './App'

describe('App', () => {
  it('introduces the personal tools workspace and local processing promise', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: '个人工具箱' })).toBeInTheDocument()
    expect(screen.getByText('所有处理均在当前浏览器中完成')).toBeInTheDocument()
  })
})
```

- [ ] **Step 5: Run the test and verify the missing application fails**

Run:

```bash
npm run test:run -- src/App.test.tsx
```

Expected: FAIL because `./App` does not exist.

- [ ] **Step 6: Add the minimal application document and React entry**

Create `index.html`:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="在浏览器本地完成 JSON、Base64、URL 和时间戳转换。" />
    <meta name="theme-color" content="#f4f6fb" />
    <title>个人工具箱</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

Create `src/App.tsx`:

```tsx
export function App() {
  return (
    <main>
      <h1>个人工具箱</h1>
      <p>所有处理均在当前浏览器中完成</p>
    </main>
  )
}
```

Create `src/main.tsx`:

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

Create `src/styles.css`:

```css
:root {
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: #17213b;
  background: #f4f6fb;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
}

button,
input,
textarea,
select {
  font: inherit;
}
```

- [ ] **Step 7: Run the smoke test and commit**

Run:

```bash
npm run test:run -- src/App.test.tsx
```

Expected: PASS.

Run:

```bash
git add package.json package-lock.json tsconfig.json vite.config.ts index.html src
git commit -m "chore: bootstrap personal tools app"
```

## Task 2: Define the transform contract and JSON conversion

**Files:**

- Create: `src/domain/result.ts`
- Create: `src/tools/json/jsonTransform.test.ts`
- Create: `src/tools/json/jsonTransform.ts`

- [ ] **Step 1: Define the shared result contract**

Create `src/domain/result.ts`:

```ts
export interface TransformError {
  code: string
  message: string
  line?: number
  column?: number
}

export type TransformResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: TransformError }

export const success = <T>(value: T): TransformResult<T> => ({ ok: true, value })
export const failure = (error: TransformError): TransformResult<never> => ({ ok: false, error })
```

- [ ] **Step 2: Write failing JSON behavior tests**

Create `src/tools/json/jsonTransform.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { formatJson, minifyJson, validateJson } from './jsonTransform'

describe('JSON transforms', () => {
  it('formats nested JSON with two spaces', () => {
    expect(formatJson('{"name":"工具","items":[1,2]}')).toEqual({
      ok: true,
      value: '{\n  "name": "工具",\n  "items": [\n    1,\n    2\n  ]\n}',
    })
  })

  it('minifies valid JSON', () => {
    expect(minifyJson('{ "ok": true, "emoji": "🧰" }')).toEqual({
      ok: true,
      value: '{"ok":true,"emoji":"🧰"}',
    })
  })

  it('validates without changing the source', () => {
    expect(validateJson(' [1, 2] ')).toEqual({ ok: true, value: 'JSON 有效' })
  })

  it('reports an actionable error while preserving the caller input', () => {
    const result = formatJson('{\n  "name":\n}')
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error.code).toBe('invalid-json')
      expect(result.error.message).toContain('JSON')
    }
  })
})
```

- [ ] **Step 3: Run the JSON tests and verify they fail**

Run:

```bash
npm run test:run -- src/tools/json/jsonTransform.test.ts
```

Expected: FAIL because `jsonTransform.ts` does not exist.

- [ ] **Step 4: Implement JSON parsing, formatting, minifying, and validation**

Create `src/tools/json/jsonTransform.ts`:

```ts
import { failure, success, type TransformResult } from '../../domain/result'

function positionFromError(input: string, error: unknown) {
  const message = error instanceof Error ? error.message : ''
  const match = message.match(/position\s+(\d+)/i)
  if (!match) return {}

  const position = Number(match[1])
  const prefix = input.slice(0, position)
  const lines = prefix.split('\n')
  return { line: lines.length, column: lines.at(-1)!.length + 1 }
}

function parseJson(input: string): TransformResult<unknown> {
  if (!input.trim()) {
    return failure({ code: 'empty-json', message: '请输入 JSON 内容。' })
  }

  try {
    return success(JSON.parse(input))
  } catch (error) {
    return failure({
      code: 'invalid-json',
      message: 'JSON 语法无效，请检查引号、逗号和括号。',
      ...positionFromError(input, error),
    })
  }
}

export function formatJson(input: string): TransformResult<string> {
  const parsed = parseJson(input)
  return parsed.ok ? success(JSON.stringify(parsed.value, null, 2)) : parsed
}

export function minifyJson(input: string): TransformResult<string> {
  const parsed = parseJson(input)
  return parsed.ok ? success(JSON.stringify(parsed.value)) : parsed
}

export function validateJson(input: string): TransformResult<string> {
  const parsed = parseJson(input)
  return parsed.ok ? success('JSON 有效') : parsed
}
```

- [ ] **Step 5: Run JSON tests and commit**

Run:

```bash
npm run test:run -- src/tools/json/jsonTransform.test.ts
```

Expected: 4 tests PASS.

Run:

```bash
git add src/domain/result.ts src/tools/json
git commit -m "feat: add tested JSON transforms"
```

## Task 3: Add UTF-8 Base64 and URL-component conversion

**Files:**

- Create: `src/tools/base64/base64Transform.test.ts`
- Create: `src/tools/base64/base64Transform.ts`
- Create: `src/tools/url/urlTransform.test.ts`
- Create: `src/tools/url/urlTransform.ts`

- [ ] **Step 1: Write failing Base64 tests**

Create `src/tools/base64/base64Transform.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { decodeBase64Text, encodeBase64Text } from './base64Transform'

describe('Base64 transforms', () => {
  it('round-trips Chinese and emoji as UTF-8', () => {
    const encoded = encodeBase64Text('你好，工具箱 🧰')
    expect(encoded.ok).toBe(true)
    if (encoded.ok) {
      expect(decodeBase64Text(encoded.value)).toEqual({ ok: true, value: '你好，工具箱 🧰' })
    }
  })

  it('accepts an empty string', () => {
    expect(encodeBase64Text('')).toEqual({ ok: true, value: '' })
    expect(decodeBase64Text('')).toEqual({ ok: true, value: '' })
  })

  it('rejects invalid characters and padding', () => {
    const result = decodeBase64Text('not base64===')
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error.code).toBe('invalid-base64')
  })
})
```

- [ ] **Step 2: Write failing URL-component tests**

Create `src/tools/url/urlTransform.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { decodeUrlComponent, encodeUrlComponent } from './urlTransform'

describe('URL component transforms', () => {
  it('round-trips Chinese, spaces, and query separators', () => {
    const source = '关键词=工具 箱&类型=开发'
    const encoded = encodeUrlComponent(source)
    expect(encoded.ok).toBe(true)
    if (encoded.ok) expect(decodeUrlComponent(encoded.value)).toEqual({ ok: true, value: source })
  })

  it('reports an invalid percent sequence', () => {
    const result = decodeUrlComponent('%E0%A4%A')
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error.code).toBe('invalid-url-component')
  })
})
```

- [ ] **Step 3: Run both suites and verify missing modules fail**

Run:

```bash
npm run test:run -- src/tools/base64/base64Transform.test.ts src/tools/url/urlTransform.test.ts
```

Expected: FAIL because both implementation modules are missing.

- [ ] **Step 4: Implement strict standard Base64 conversion**

Create `src/tools/base64/base64Transform.ts`:

```ts
import { failure, success, type TransformResult } from '../../domain/result'

const STANDARD_BASE64 = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/

function bytesToBinary(bytes: Uint8Array) {
  let binary = ''
  for (let start = 0; start < bytes.length; start += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(start, start + 0x8000))
  }
  return binary
}

export function encodeBase64Text(input: string): TransformResult<string> {
  return success(btoa(bytesToBinary(new TextEncoder().encode(input))))
}

export function decodeBase64Text(input: string): TransformResult<string> {
  const normalized = input.trim()
  if (!STANDARD_BASE64.test(normalized)) {
    return failure({
      code: 'invalid-base64',
      message: '这不是有效的标准 Base64，请检查字符和填充。',
    })
  }

  try {
    const binary = atob(normalized)
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0))
    return success(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
  } catch {
    return failure({
      code: 'invalid-base64',
      message: 'Base64 无法解码为 UTF-8 文本。',
    })
  }
}
```

- [ ] **Step 5: Implement URL-component conversion**

Create `src/tools/url/urlTransform.ts`:

```ts
import { failure, success, type TransformResult } from '../../domain/result'

export function encodeUrlComponent(input: string): TransformResult<string> {
  try {
    return success(encodeURIComponent(input))
  } catch {
    return failure({
      code: 'invalid-text',
      message: '文本包含无法编码的字符。',
    })
  }
}

export function decodeUrlComponent(input: string): TransformResult<string> {
  try {
    return success(decodeURIComponent(input))
  } catch {
    return failure({
      code: 'invalid-url-component',
      message: 'URL 组件包含无效或不完整的百分号编码。',
    })
  }
}
```

- [ ] **Step 6: Run both suites and commit**

Run:

```bash
npm run test:run -- src/tools/base64/base64Transform.test.ts src/tools/url/urlTransform.test.ts
```

Expected: 5 tests PASS.

Run:

```bash
git add src/tools/base64 src/tools/url
git commit -m "feat: add Base64 and URL component transforms"
```

## Task 4: Add timestamp and date-time conversion

**Files:**

- Create: `src/tools/timestamp/timestampTransform.test.ts`
- Create: `src/tools/timestamp/timestampTransform.ts`

- [ ] **Step 1: Write failing timestamp tests**

Create `src/tools/timestamp/timestampTransform.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { dateTimeToTimestamp, timestampToDate } from './timestampTransform'

describe('timestamp transforms', () => {
  it('auto-detects a 10-digit seconds timestamp', () => {
    const result = timestampToDate('1704067200', 'auto')
    expect(result).toEqual({
      ok: true,
      value: {
        seconds: 1704067200,
        milliseconds: 1704067200000,
        iso: '2024-01-01T00:00:00.000Z',
      },
    })
  })

  it('auto-detects a 13-digit milliseconds timestamp', () => {
    const result = timestampToDate('1704067200000', 'auto')
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.value.seconds).toBe(1704067200)
  })

  it('requires a unit for an ambiguous timestamp', () => {
    const result = timestampToDate('12345', 'auto')
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error.code).toBe('ambiguous-unit')
  })

  it('converts an explicit UTC date-time', () => {
    expect(dateTimeToTimestamp('2024-01-01T00:00:00', 'utc')).toEqual({
      ok: true,
      value: {
        seconds: 1704067200,
        milliseconds: 1704067200000,
        iso: '2024-01-01T00:00:00.000Z',
      },
    })
  })

  it('rejects impossible calendar values', () => {
    const result = dateTimeToTimestamp('2024-02-31T10:00:00', 'utc')
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error.code).toBe('invalid-date-time')
  })
})
```

- [ ] **Step 2: Run the suite and verify it fails**

Run:

```bash
npm run test:run -- src/tools/timestamp/timestampTransform.test.ts
```

Expected: FAIL because the implementation module is missing.

- [ ] **Step 3: Implement explicit unit and time-zone conversion**

Create `src/tools/timestamp/timestampTransform.ts`:

```ts
import { failure, success, type TransformResult } from '../../domain/result'

export type TimestampUnit = 'auto' | 'seconds' | 'milliseconds'
export type TimeZoneMode = 'local' | 'utc'

export interface TimestampResult {
  seconds: number
  milliseconds: number
  iso: string
}

function fromMilliseconds(milliseconds: number): TransformResult<TimestampResult> {
  const date = new Date(milliseconds)
  if (!Number.isFinite(milliseconds) || Number.isNaN(date.getTime())) {
    return failure({ code: 'out-of-range', message: '时间超出浏览器可表示的日期范围。' })
  }
  return success({
    seconds: Math.trunc(milliseconds / 1000),
    milliseconds,
    iso: date.toISOString(),
  })
}

export function timestampToDate(input: string, unit: TimestampUnit): TransformResult<TimestampResult> {
  const normalized = input.trim()
  if (!/^-?\d+$/.test(normalized)) {
    return failure({ code: 'invalid-timestamp', message: '请输入整数时间戳。' })
  }

  let resolvedUnit = unit
  if (unit === 'auto') {
    const digits = normalized.replace('-', '').length
    if (digits === 10) resolvedUnit = 'seconds'
    else if (digits === 13) resolvedUnit = 'milliseconds'
    else {
      return failure({
        code: 'ambiguous-unit',
        message: '无法自动判断单位，请选择秒或毫秒。',
      })
    }
  }

  const value = Number(normalized)
  if (!Number.isSafeInteger(value)) {
    return failure({ code: 'unsafe-timestamp', message: '时间戳过大，无法安全转换。' })
  }
  return fromMilliseconds(resolvedUnit === 'seconds' ? value * 1000 : value)
}

const DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/

export function dateTimeToTimestamp(
  input: string,
  zone: TimeZoneMode,
): TransformResult<TimestampResult> {
  const match = input.match(DATE_TIME)
  if (!match) {
    return failure({
      code: 'invalid-date-time',
      message: '请输入完整日期和时间。',
    })
  }

  const [, yearText, monthText, dayText, hourText, minuteText, secondText = '0'] = match
  const parts = [yearText, monthText, dayText, hourText, minuteText, secondText].map(Number)
  const [year, month, day, hour, minute, second] = parts
  const milliseconds =
    zone === 'utc'
      ? Date.UTC(year, month - 1, day, hour, minute, second)
      : new Date(year, month - 1, day, hour, minute, second).getTime()
  const date = new Date(milliseconds)

  const roundTrip =
    zone === 'utc'
      ? [
          date.getUTCFullYear(),
          date.getUTCMonth() + 1,
          date.getUTCDate(),
          date.getUTCHours(),
          date.getUTCMinutes(),
          date.getUTCSeconds(),
        ]
      : [
          date.getFullYear(),
          date.getMonth() + 1,
          date.getDate(),
          date.getHours(),
          date.getMinutes(),
          date.getSeconds(),
        ]

  if (roundTrip.some((value, index) => value !== parts[index])) {
    return failure({ code: 'invalid-date-time', message: '日期或时间不存在。' })
  }

  return fromMilliseconds(milliseconds)
}

export function formatForZone(iso: string, zone: TimeZoneMode) {
  const date = new Date(iso)
  if (zone === 'utc') return date.toISOString().replace('T', ' ').replace('.000Z', ' UTC')
  return new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium',
    timeStyle: 'medium',
    hour12: false,
    timeZoneName: 'short',
  }).format(date)
}
```

- [ ] **Step 4: Run the timestamp suite and commit**

Run:

```bash
npm run test:run -- src/tools/timestamp/timestampTransform.test.ts
```

Expected: 5 tests PASS.

Run:

```bash
git add src/tools/timestamp
git commit -m "feat: add timestamp conversion"
```

## Task 5: Add hash navigation and browser-local drafts

**Files:**

- Create: `src/state/hashTool.test.ts`
- Create: `src/state/hashTool.ts`
- Create: `src/state/storage.test.ts`
- Create: `src/state/storage.ts`

- [ ] **Step 1: Write failing state tests**

Create `src/state/hashTool.test.ts`:

```ts
import { beforeEach, describe, expect, it } from 'vitest'
import { parseToolHash, readStoredTool, toolHash, type ToolId } from './hashTool'

describe('tool hash state', () => {
  beforeEach(() => localStorage.clear())

  it.each<[string, ToolId | null]>([
    ['#/json', 'json'],
    ['#/base64', 'base64'],
    ['#/url', 'url'],
    ['#/timestamp', 'timestamp'],
    ['#/unknown', null],
    ['', null],
  ])('parses %s', (hash, expected) => {
    expect(parseToolHash(hash)).toBe(expected)
  })

  it('creates a stable shareable hash', () => {
    expect(toolHash('timestamp')).toBe('#/timestamp')
  })

  it('restores a valid last-used tool only when the hash is absent', () => {
    localStorage.setItem('personal-tools:active-tool', 'url')
    expect(readStoredTool()).toBe('url')
    localStorage.setItem('personal-tools:active-tool', 'unknown')
    expect(readStoredTool()).toBeNull()
  })
})
```

Create `src/state/storage.test.ts`:

```ts
import { beforeEach, describe, expect, it } from 'vitest'
import { clearPersonalToolsData, draftKey, readDraft, writeDraft } from './storage'

describe('browser-local storage', () => {
  beforeEach(() => localStorage.clear())

  it('stores drafts independently by tool', () => {
    writeDraft('json', '{"ok":true}')
    writeDraft('base64', '你好')
    expect(readDraft('json')).toBe('{"ok":true}')
    expect(readDraft('base64')).toBe('你好')
  })

  it('clears only personal tool keys', () => {
    localStorage.setItem('unrelated', 'keep')
    localStorage.setItem(draftKey('json'), '{}')
    clearPersonalToolsData()
    expect(localStorage.getItem('unrelated')).toBe('keep')
    expect(readDraft('json')).toBe('')
  })
})
```

- [ ] **Step 2: Run the suites and verify they fail**

Run:

```bash
npm run test:run -- src/state/hashTool.test.ts src/state/storage.test.ts
```

Expected: FAIL because both implementation modules are missing.

- [ ] **Step 3: Implement hash parsing and the active-tool hook**

Create `src/state/hashTool.ts`:

```ts
import { useEffect, useState } from 'react'

export const TOOL_IDS = ['json', 'base64', 'url', 'timestamp'] as const
export type ToolId = (typeof TOOL_IDS)[number]
const ACTIVE_TOOL_KEY = 'personal-tools:active-tool'

export function parseToolHash(hash: string): ToolId | null {
  const candidate = hash.replace(/^#\//, '')
  return TOOL_IDS.includes(candidate as ToolId) ? (candidate as ToolId) : null
}

export function toolHash(tool: ToolId) {
  return `#/${tool}`
}

export function readStoredTool(): ToolId | null {
  const value = localStorage.getItem(ACTIVE_TOOL_KEY)
  return TOOL_IDS.includes(value as ToolId) ? (value as ToolId) : null
}

export function useHashTool() {
  const [tool, setToolState] = useState<ToolId>(
    () => parseToolHash(location.hash) ?? readStoredTool() ?? 'json',
  )

  useEffect(() => {
    if (!parseToolHash(location.hash)) history.replaceState(null, '', toolHash(tool))
    const onHashChange = () => setToolState(parseToolHash(location.hash) ?? 'json')
    addEventListener('hashchange', onHashChange)
    return () => removeEventListener('hashchange', onHashChange)
  }, [tool])

  useEffect(() => localStorage.setItem(ACTIVE_TOOL_KEY, tool), [tool])

  const setTool = (next: ToolId) => {
    if (location.hash === toolHash(next)) setToolState(next)
    else location.hash = toolHash(next)
  }

  return [tool, setTool] as const
}
```

- [ ] **Step 4: Implement scoped draft storage**

Create `src/state/storage.ts`:

```ts
import { useEffect, useState } from 'react'
import type { ToolId } from './hashTool'

const PREFIX = 'personal-tools:'
export const draftKey = (tool: ToolId) => `${PREFIX}draft:${tool}`

export function readDraft(tool: ToolId) {
  return localStorage.getItem(draftKey(tool)) ?? ''
}

export function writeDraft(tool: ToolId, value: string) {
  localStorage.setItem(draftKey(tool), value)
}

export function clearPersonalToolsData() {
  Object.keys(localStorage)
    .filter((key) => key.startsWith(PREFIX))
    .forEach((key) => localStorage.removeItem(key))
}

export function useDraft(tool: ToolId) {
  return useStoredDraft(tool, '', (raw) => raw, (value) => value)
}

export function useStoredDraft<T>(
  tool: ToolId,
  initialValue: T,
  parse: (raw: string) => T,
  serialize: (value: T) => string,
) {
  const [value, setValue] = useState<T>(() => {
    const raw = readDraft(tool)
    if (!raw) return initialValue
    try {
      return parse(raw)
    } catch {
      return initialValue
    }
  })
  useEffect(() => writeDraft(tool, serialize(value)), [tool, value, serialize])
  return [value, setValue] as const
}
```

- [ ] **Step 5: Run the state suites and commit**

Run:

```bash
npm run test:run -- src/state/hashTool.test.ts src/state/storage.test.ts
```

Expected: all state tests PASS.

Run:

```bash
git add src/state
git commit -m "feat: add hash navigation and local drafts"
```

## Task 6: Build the responsive application shell

**Files:**

- Create: `src/components/AppShell.test.tsx`
- Create: `src/components/AppShell.tsx`
- Create: `src/tools/registry.ts`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Write a failing shell interaction test**

Create `src/components/AppShell.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AppShell } from './AppShell'

describe('AppShell', () => {
  it('renders every tool and changes the active tool', async () => {
    const onToolChange = vi.fn()
    render(
      <AppShell activeTool="json" onToolChange={onToolChange} onClearLocalData={vi.fn()}>
        <div>工作区</div>
      </AppShell>,
    )
    expect(screen.getAllByText('JSON').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Base64').length).toBeGreaterThan(0)
    await userEvent.click(screen.getByRole('button', { name: /打开 Base64/ }))
    expect(onToolChange).toHaveBeenCalledWith('base64')
  })
})
```

- [ ] **Step 2: Run the shell test and verify it fails**

Run:

```bash
npm run test:run -- src/components/AppShell.test.tsx
```

Expected: FAIL because `AppShell` does not exist.

- [ ] **Step 3: Create the tool registry metadata**

Create `src/tools/registry.ts`:

```ts
import { Braces, Clock3, Link2, TextQuote, type LucideIcon } from 'lucide-react'
import type { ToolId } from '../state/hashTool'

export interface ToolDefinition {
  id: ToolId
  label: string
  description: string
  icon: LucideIcon
}

export const tools: ToolDefinition[] = [
  { id: 'json', label: 'JSON', description: '格式化、压缩与校验', icon: Braces },
  { id: 'base64', label: 'Base64', description: 'UTF-8 文本编解码', icon: TextQuote },
  { id: 'url', label: 'URL', description: 'URL 组件编解码', icon: Link2 },
  { id: 'timestamp', label: '时间戳', description: '时间戳与日期互转', icon: Clock3 },
]
```

- [ ] **Step 4: Implement the shell**

Create `src/components/AppShell.tsx`:

```tsx
import { ShieldCheck, Trash2, Wrench } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ToolId } from '../state/hashTool'
import { tools } from '../tools/registry'

interface AppShellProps {
  activeTool: ToolId
  onToolChange: (tool: ToolId) => void
  onClearLocalData: () => void
  children: ReactNode
}

export function AppShell({ activeTool, onToolChange, onClearLocalData, children }: AppShellProps) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark"><Wrench size={18} /></span>
          <div><strong>个人工具箱</strong><span>LOCAL WORKSPACE</span></div>
        </div>
        <nav aria-label="工具导航">
          {tools.map(({ id, label, description, icon: Icon }) => (
            <button
              key={id}
              className="nav-item"
              data-active={activeTool === id}
              aria-current={activeTool === id ? 'page' : undefined}
              aria-label={`打开 ${label}`}
              onClick={() => onToolChange(id)}
            >
              <Icon size={18} />
              <span><strong>{label}</strong><small>{description}</small></span>
            </button>
          ))}
        </nav>
        <div className="privacy-note"><ShieldCheck size={16} /><span>所有处理均在当前浏览器中完成</span></div>
        <button className="clear-data" onClick={onClearLocalData}><Trash2 size={16} />清除本地数据</button>
      </aside>
      <header className="mobile-header">
        <div className="brand"><span className="brand-mark"><Wrench size={18} /></span><strong>个人工具箱</strong></div>
        <label>
          <span className="sr-only">选择工具</span>
          <select value={activeTool} onChange={(event) => onToolChange(event.target.value as ToolId)}>
            {tools.map((tool) => <option key={tool.id} value={tool.id}>{tool.label}</option>)}
          </select>
        </label>
      </header>
      <main className="workspace">{children}</main>
    </div>
  )
}
```

- [ ] **Step 5: Compose the shell in the application**

Replace `src/App.tsx` with:

```tsx
import { AppShell } from './components/AppShell'
import { clearPersonalToolsData } from './state/storage'
import { useHashTool } from './state/hashTool'

export function App() {
  const [activeTool, setActiveTool] = useHashTool()
  const clearData = () => {
    clearPersonalToolsData()
    location.reload()
  }

  return (
    <AppShell activeTool={activeTool} onToolChange={setActiveTool} onClearLocalData={clearData}>
      <section className="empty-workspace">
        <p className="eyebrow">当前工具</p>
        <h1>个人工具箱</h1>
        <p>所有处理均在当前浏览器中完成</p>
      </section>
    </AppShell>
  )
}
```

- [ ] **Step 6: Add the complete shell and responsive styles**

Append to `src/styles.css`:

```css
:root {
  --ink: #17213b;
  --muted: #6f7890;
  --line: #dfe4ee;
  --surface: #ffffff;
  --surface-soft: #f8f9fc;
  --accent: #5f60df;
  --accent-soft: #ececff;
  --danger: #b42318;
  --shadow: 0 18px 48px rgba(28, 39, 72, 0.08);
}

button {
  color: inherit;
}

button:focus-visible,
textarea:focus-visible,
input:focus-visible,
select:focus-visible {
  outline: 3px solid rgba(95, 96, 223, 0.3);
  outline-offset: 2px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.app-shell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 272px minmax(0, 1fr);
}

.sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  padding: 28px 20px 22px;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--line);
  background: rgba(250, 251, 255, 0.92);
  backdrop-filter: blur(18px);
}

.brand {
  display: flex;
  align-items: center;
  gap: 11px;
}

.brand-mark {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  color: white;
  background: var(--accent);
}

.brand div {
  display: grid;
  gap: 3px;
}

.brand span:last-child {
  color: var(--muted);
  font-size: 10px;
  letter-spacing: 0.12em;
}

.sidebar nav {
  display: grid;
  gap: 8px;
  margin-top: 42px;
}

.nav-item {
  min-height: 64px;
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 11px 13px;
  border: 1px solid transparent;
  border-radius: 14px;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.nav-item span {
  display: grid;
  gap: 3px;
}

.nav-item small {
  color: var(--muted);
}

.nav-item[data-active="true"] {
  border-color: #d8d9ff;
  color: #4142b6;
  background: var(--accent-soft);
}

.privacy-note {
  margin-top: auto;
  display: flex;
  gap: 9px;
  padding: 12px;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.5;
}

.clear-data {
  min-height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  cursor: pointer;
}

.workspace {
  min-width: 0;
  padding: clamp(24px, 5vw, 72px);
}

.mobile-header {
  display: none;
}

@media (max-width: 760px) {
  .app-shell {
    grid-template-columns: 1fr;
  }

  .sidebar {
    display: none;
  }

  .mobile-header {
    position: sticky;
    top: 0;
    z-index: 10;
    min-height: 72px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 16px;
    border-bottom: 1px solid var(--line);
    background: rgba(250, 251, 255, 0.94);
    backdrop-filter: blur(18px);
  }

  .mobile-header select {
    min-height: 44px;
    max-width: 138px;
    padding: 0 34px 0 12px;
    border: 1px solid var(--line);
    border-radius: 11px;
    background: white;
  }

  .workspace {
    padding: 24px 16px 48px;
  }
}
```

- [ ] **Step 7: Run shell and app tests and commit**

Run:

```bash
npm run test:run -- src/components/AppShell.test.tsx src/App.test.tsx
```

Expected: both suites PASS.

Run:

```bash
git add src
git commit -m "feat: add responsive tools workspace shell"
```

## Task 7: Build the shared text-tool interface and three text tools

**Files:**

- Create: `src/components/CopyButton.tsx`
- Create: `src/components/TextToolLayout.tsx`
- Create: `src/tools/json/JsonTool.test.tsx`
- Create: `src/tools/json/JsonTool.tsx`
- Create: `src/tools/base64/Base64Tool.tsx`
- Create: `src/tools/url/UrlTool.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Write the failing JSON tool interaction test**

Create `src/tools/json/JsonTool.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { JsonTool } from './JsonTool'

describe('JsonTool', () => {
  beforeEach(() => localStorage.clear())

  it('formats JSON and exposes the output for copying', async () => {
    render(<JsonTool />)
    await userEvent.type(screen.getByLabelText('JSON 输入'), '{"ok":true}')
    await userEvent.click(screen.getByRole('button', { name: '执行格式化' }))
    expect(screen.getByLabelText('JSON 输出')).toHaveValue('{\n  "ok": true\n}')
    expect(screen.getByRole('button', { name: '复制结果' })).toBeEnabled()
  })

  it('keeps the source and shows an error for invalid JSON', async () => {
    render(<JsonTool />)
    const input = screen.getByLabelText('JSON 输入')
    await userEvent.type(input, '{"ok":}')
    await userEvent.click(screen.getByRole('button', { name: '执行格式化' }))
    expect(input).toHaveValue('{"ok":}')
    expect(screen.getByRole('alert')).toHaveTextContent('JSON')
  })
})
```

- [ ] **Step 2: Run the JSON component test and verify it fails**

Run:

```bash
npm run test:run -- src/tools/json/JsonTool.test.tsx
```

Expected: FAIL because `JsonTool` does not exist.

- [ ] **Step 3: Implement accessible copy and shared text workspace components**

Create `src/components/CopyButton.tsx`:

```tsx
import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

export function CopyButton({ value }: { value: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'error'>('idle')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setState('copied')
      setTimeout(() => setState('idle'), 1600)
    } catch {
      setState('error')
    }
  }

  return (
    <div className="copy-wrap">
      <button className="secondary-button" disabled={!value} onClick={copy} aria-label="复制结果">
        {state === 'copied' ? <Check size={16} /> : <Copy size={16} />}
        {state === 'copied' ? '已复制' : '复制'}
      </button>
      {state === 'error' && <span role="alert">无法访问剪贴板，请手动复制。</span>}
    </div>
  )
}
```

Create `src/components/TextToolLayout.tsx`:

```tsx
import type { ReactNode } from 'react'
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
  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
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
```

- [ ] **Step 4: Implement the JSON tool**

Create `src/tools/json/JsonTool.tsx`:

```tsx
import { useState } from 'react'
import { TextToolLayout } from '../../components/TextToolLayout'
import { useDraft } from '../../state/storage'
import { formatJson, minifyJson, validateJson } from './jsonTransform'

type JsonAction = 'format' | 'minify' | 'validate'

export function JsonTool() {
  const [input, setInput] = useDraft('json')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [action, setAction] = useState<JsonAction>('format')

  const run = () => {
    const result =
      action === 'format' ? formatJson(input) : action === 'minify' ? minifyJson(input) : validateJson(input)
    if (result.ok) {
      setOutput(result.value)
      setError('')
    } else {
      const position = result.error.line ? `（第 ${result.error.line} 行，第 ${result.error.column} 列）` : ''
      setError(`${result.error.message}${position}`)
    }
  }

  const labels = { format: '格式化', minify: '压缩', validate: '校验' }
  return (
    <TextToolLayout
      title="JSON"
      description="格式化、压缩或校验 JSON；错误不会覆盖你的原文。"
      inputLabel="JSON 输入"
      outputLabel="JSON 输出"
      input={input}
      output={output}
      error={error}
      onInputChange={setInput}
      onRun={run}
      onClear={() => { setInput(''); setOutput(''); setError('') }}
      onExample={() => setInput('{"name":"个人工具箱","local":true,"tools":["JSON","Base64","URL","时间戳"]}')}
      primaryLabel={`执行${labels[action]}`}
      controls={
        <div className="segmented" aria-label="JSON 操作">
          {(Object.keys(labels) as JsonAction[]).map((value) => (
            <button key={value} data-active={action === value} onClick={() => setAction(value)}>{labels[value]}</button>
          ))}
        </div>
      }
    />
  )
}
```

- [ ] **Step 5: Implement the Base64 tool**

Create `src/tools/base64/Base64Tool.tsx`:

```tsx
import { useState } from 'react'
import { TextToolLayout } from '../../components/TextToolLayout'
import { useDraft } from '../../state/storage'
import { decodeBase64Text, encodeBase64Text } from './base64Transform'

export function Base64Tool() {
  const [input, setInput] = useDraft('base64')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')
  const run = () => {
    const result = mode === 'encode' ? encodeBase64Text(input) : decodeBase64Text(input)
    if (result.ok) { setOutput(result.value); setError('') }
    else setError(result.error.message)
  }
  return (
    <TextToolLayout
      title="Base64"
      description="按 UTF-8 处理中文和 Emoji；解码仅接受标准 Base64。"
      inputLabel={mode === 'encode' ? '文本输入' : 'Base64 输入'}
      outputLabel={mode === 'encode' ? 'Base64 输出' : '文本输出'}
      input={input}
      output={output}
      error={error}
      onInputChange={setInput}
      onRun={run}
      onClear={() => { setInput(''); setOutput(''); setError('') }}
      onExample={() => setInput(mode === 'encode' ? '你好，个人工具箱 🧰' : '5L2g5aW977yM5Liq5Lq65bel5YW3566xIPCfp7A=')}
      primaryLabel={mode === 'encode' ? '编码' : '解码'}
      controls={
        <div className="segmented" aria-label="Base64 操作">
          <button data-active={mode === 'encode'} onClick={() => setMode('encode')}>编码</button>
          <button data-active={mode === 'decode'} onClick={() => setMode('decode')}>解码</button>
        </div>
      }
    />
  )
}
```

- [ ] **Step 6: Implement the URL-component tool**

Create `src/tools/url/UrlTool.tsx`:

```tsx
import { useState } from 'react'
import { TextToolLayout } from '../../components/TextToolLayout'
import { useDraft } from '../../state/storage'
import { decodeUrlComponent, encodeUrlComponent } from './urlTransform'

export function UrlTool() {
  const [input, setInput] = useDraft('url')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')
  const run = () => {
    const result = mode === 'encode' ? encodeUrlComponent(input) : decodeUrlComponent(input)
    if (result.ok) { setOutput(result.value); setError('') }
    else setError(result.error.message)
  }
  return (
    <TextToolLayout
      title="URL 组件"
      description="适合处理查询参数值或路径片段，不会智能拆分整条 URL。"
      inputLabel={mode === 'encode' ? '文本输入' : 'URL 组件输入'}
      outputLabel={mode === 'encode' ? '编码输出' : '解码输出'}
      input={input}
      output={output}
      error={error}
      onInputChange={setInput}
      onRun={run}
      onClear={() => { setInput(''); setOutput(''); setError('') }}
      onExample={() => setInput(mode === 'encode' ? '关键词=个人工具箱&类型=开发' : '%E5%B7%A5%E5%85%B7%20%E7%AE%B1')}
      primaryLabel={mode === 'encode' ? '编码' : '解码'}
      controls={
        <div className="segmented" aria-label="URL 组件操作">
          <button data-active={mode === 'encode'} onClick={() => setMode('encode')}>编码</button>
          <button data-active={mode === 'decode'} onClick={() => setMode('decode')}>解码</button>
        </div>
      }
    />
  )
}
```

- [ ] **Step 7: Add shared tool workspace styles**

Append to `src/styles.css`:

```css
.tool-page {
  max-width: 1180px;
  margin: 0 auto;
}

.tool-header {
  margin-bottom: 26px;
}

.eyebrow {
  margin: 0 0 8px;
  color: var(--accent);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.11em;
  text-transform: uppercase;
}

.tool-header h1 {
  margin: 0;
  font-size: clamp(32px, 5vw, 50px);
  letter-spacing: -0.05em;
}

.tool-header > p:last-child {
  max-width: 680px;
  margin: 12px 0 0;
  color: var(--muted);
  line-height: 1.7;
}

.segmented {
  width: fit-content;
  display: flex;
  gap: 4px;
  margin-bottom: 16px;
  padding: 4px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
}

.segmented button {
  min-height: 38px;
  padding: 0 16px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  cursor: pointer;
}

.segmented button[data-active="true"] {
  color: #4142b6;
  background: var(--accent-soft);
}

.editor-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.editor-panel {
  min-width: 0;
  overflow: hidden;
  display: grid;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--surface);
  box-shadow: var(--shadow);
}

.editor-panel > span {
  padding: 13px 16px;
  border-bottom: 1px solid var(--line);
  color: var(--muted);
  font-size: 13px;
  font-weight: 700;
}

.editor-panel textarea {
  width: 100%;
  min-height: 390px;
  resize: vertical;
  padding: 18px;
  border: 0;
  outline: 0;
  color: var(--ink);
  background: transparent;
  font: 14px/1.7 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.error-message {
  margin: 14px 0 0;
  color: var(--danger);
}

.action-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
}

.primary-button,
.secondary-button,
.quiet-button {
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 17px;
  border-radius: 12px;
  cursor: pointer;
}

.primary-button {
  border: 1px solid var(--accent);
  color: white;
  background: var(--accent);
}

.secondary-button {
  border: 1px solid var(--line);
  background: var(--surface);
}

.quiet-button {
  border: 1px solid transparent;
  color: var(--muted);
  background: transparent;
}

.secondary-button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.copy-wrap {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.copy-wrap [role="alert"] {
  color: var(--danger);
  font-size: 12px;
}

.shortcut {
  margin-left: auto;
  color: var(--muted);
  font-size: 12px;
}

@media (max-width: 900px) {
  .editor-grid {
    grid-template-columns: 1fr;
  }

  .editor-panel textarea {
    min-height: 260px;
  }
}

@media (max-width: 560px) {
  .segmented {
    width: 100%;
  }

  .segmented button {
    flex: 1;
  }

  .primary-button,
  .secondary-button,
  .quiet-button {
    min-height: 48px;
  }

  .shortcut {
    width: 100%;
    margin: 2px 0 0;
  }
}
```

- [ ] **Step 8: Run tests and commit**

Run:

```bash
npm run test:run -- src/tools/json/JsonTool.test.tsx
```

Expected: 2 tests PASS.

Run:

```bash
git add src
git commit -m "feat: add JSON Base64 and URL workspaces"
```

## Task 8: Build the timestamp workspace and connect the registry

**Files:**

- Create: `src/tools/timestamp/TimestampTool.test.tsx`
- Create: `src/tools/timestamp/TimestampTool.tsx`
- Modify: `src/App.tsx`
- Modify: `src/App.test.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Write the failing timestamp component test**

Create `src/tools/timestamp/TimestampTool.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { TimestampTool } from './TimestampTool'

describe('TimestampTool', () => {
  it('converts seconds and labels both units and UTC', async () => {
    render(<TimestampTool />)
    await userEvent.clear(screen.getByLabelText('时间戳输入'))
    await userEvent.type(screen.getByLabelText('时间戳输入'), '1704067200')
    await userEvent.click(screen.getByRole('button', { name: '转换时间戳' }))
    expect(screen.getByText('1704067200 秒')).toBeInTheDocument()
    expect(screen.getByText('1704067200000 毫秒')).toBeInTheDocument()
    expect(screen.getByText(/2024-01-01 00:00:00 UTC/)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run the test and verify it fails**

Run:

```bash
npm run test:run -- src/tools/timestamp/TimestampTool.test.tsx
```

Expected: FAIL because `TimestampTool` does not exist.

- [ ] **Step 3: Implement the timestamp workspace**

Create `src/tools/timestamp/TimestampTool.tsx`:

```tsx
import { Clock3, RefreshCw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { CopyButton } from '../../components/CopyButton'
import { useStoredDraft } from '../../state/storage'
import {
  dateTimeToTimestamp,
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
  )
  const [result, setResult] = useState<TimestampResult | null>(null)
  const [error, setError] = useState('')
  const [now, setNow] = useState(Date.now())
  const detectedZone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, [])
  const { mode, timestamp, dateTime, unit, zone } = draft

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const run = () => {
    const next = mode === 'timestamp' ? timestampToDate(timestamp, unit) : dateTimeToTimestamp(dateTime, zone)
    if (next.ok) { setResult(next.value); setError('') }
    else setError(next.error.message)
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
    <section className="tool-page">
      <header className="tool-header">
        <p className="eyebrow">本地工具</p>
        <h1>时间戳</h1>
        <p>在秒、毫秒和明确时区的日期时间之间转换。</p>
      </header>
      <p className="current-time">当前时间：{formatForZone(new Date(now).toISOString(), zone)}</p>
      <div className="segmented" aria-label="时间转换方向">
        <button data-active={mode === 'timestamp'} onClick={() => setDraft({ ...draft, mode: 'timestamp' })}>时间戳 → 日期</button>
        <button data-active={mode === 'date'} onClick={() => setDraft({ ...draft, mode: 'date' })}>日期 → 时间戳</button>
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
        <div className="timestamp-fields">
          {mode === 'timestamp' ? (
            <>
              <label><span>时间戳</span><input aria-label="时间戳输入" value={timestamp} onChange={(event) => setDraft({ ...draft, timestamp: event.target.value })} inputMode="numeric" /></label>
              <label><span>单位</span><select value={unit} onChange={(event) => setDraft({ ...draft, unit: event.target.value as TimestampUnit })}><option value="auto">自动（10 位秒 / 13 位毫秒）</option><option value="seconds">秒</option><option value="milliseconds">毫秒</option></select></label>
            </>
          ) : (
            <label><span>日期与时间</span><input aria-label="日期时间输入" type="datetime-local" step="1" value={dateTime} onChange={(event) => setDraft({ ...draft, dateTime: event.target.value })} /></label>
          )}
          <label><span>显示时区</span><select value={zone} onChange={(event) => setDraft({ ...draft, zone: event.target.value as TimeZoneMode })}><option value="utc">UTC</option><option value="local">本地：{detectedZone}</option></select></label>
        </div>
        <div className="action-row">
          <button className="primary-button" onClick={run}>转换{mode === 'timestamp' ? '时间戳' : '日期'}</button>
          <CopyButton value={result ? `${formatForZone(result.iso, zone)}\n${result.seconds} 秒\n${result.milliseconds} 毫秒` : ''} />
          <button className="secondary-button" onClick={useNow}><RefreshCw size={16} />使用当前时间</button>
          <button className="secondary-button" onClick={() => setDraft({ ...draft, timestamp: '1704067200', dateTime: '2024-01-01T00:00:00' })}>示例</button>
          <button className="quiet-button" onClick={() => { setDraft({ ...initialDraft, timestamp: '', dateTime: '' }); setResult(null); setError('') }}>清空</button>
        </div>
        {error && <p className="error-message" role="alert">{error}</p>}
        {result && (
          <div className="timestamp-result" aria-live="polite">
            <Clock3 size={22} />
            <div><strong>{formatForZone(result.iso, zone)}</strong><span>{result.seconds} 秒</span><span>{result.milliseconds} 毫秒</span></div>
          </div>
        )}
      </div>
    </section>
  )
}
```

- [ ] **Step 4: Connect every tool to application rendering**

Replace `src/App.tsx` with:

```tsx
import { AppShell } from './components/AppShell'
import { useHashTool } from './state/hashTool'
import { clearPersonalToolsData } from './state/storage'
import { Base64Tool } from './tools/base64/Base64Tool'
import { JsonTool } from './tools/json/JsonTool'
import { TimestampTool } from './tools/timestamp/TimestampTool'
import { UrlTool } from './tools/url/UrlTool'

const toolViews = {
  json: JsonTool,
  base64: Base64Tool,
  url: UrlTool,
  timestamp: TimestampTool,
}

export function App() {
  const [activeTool, setActiveTool] = useHashTool()
  const ActiveTool = toolViews[activeTool]
  const clearData = () => {
    clearPersonalToolsData()
    location.reload()
  }

  return (
    <AppShell activeTool={activeTool} onToolChange={setActiveTool} onClearLocalData={clearData}>
      <ActiveTool />
    </AppShell>
  )
}
```

- [ ] **Step 5: Update the application smoke test for the real default tool**

Replace the first test in `src/App.test.tsx` with:

```tsx
it('opens JSON by default and shows the local-processing promise', () => {
  render(<App />)
  expect(screen.getByRole('heading', { name: 'JSON' })).toBeInTheDocument()
  expect(screen.getByText('所有处理均在当前浏览器中完成')).toBeInTheDocument()
})
```

- [ ] **Step 6: Add timestamp styles**

Append to `src/styles.css`:

```css
.timestamp-card {
  padding: clamp(18px, 4vw, 30px);
  border: 1px solid var(--line);
  border-radius: 20px;
  background: var(--surface);
  box-shadow: var(--shadow);
}

.current-time {
  margin: -8px 0 18px;
  color: var(--muted);
  font: 13px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.timestamp-fields {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.timestamp-fields label {
  display: grid;
  gap: 8px;
}

.timestamp-fields label > span {
  color: var(--muted);
  font-size: 13px;
  font-weight: 700;
}

.timestamp-fields input,
.timestamp-fields select {
  min-width: 0;
  min-height: 48px;
  padding: 0 13px;
  border: 1px solid var(--line);
  border-radius: 11px;
  color: var(--ink);
  background: var(--surface-soft);
}

.timestamp-result {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin-top: 22px;
  padding: 18px;
  border-radius: 14px;
  background: var(--accent-soft);
}

.timestamp-result div {
  display: grid;
  gap: 7px;
}

.timestamp-result span {
  color: var(--muted);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

@media (max-width: 900px) {
  .timestamp-fields {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 7: Run the focused timestamp and application tests**

Run:

```bash
npm run test:run -- src/tools/timestamp/TimestampTool.test.tsx src/App.test.tsx
```

Expected: both suites PASS.

- [ ] **Step 8: Commit the timestamp UI**

Run:

```bash
git add src/App.tsx src/App.test.tsx src/styles.css src/tools/timestamp
git commit -m "feat: add timestamp workspace and tool rendering"
```

## Task 9: Add application recovery and verify local-data clearing

**Files:**

- Create: `src/components/ErrorBoundary.test.tsx`
- Create: `src/components/ErrorBoundary.tsx`
- Modify: `src/App.test.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Write failing error-boundary and clearing tests**

Create `src/components/ErrorBoundary.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary'

function Broken() {
  throw new Error('broken')
}

describe('ErrorBoundary', () => {
  it('offers a safe reload instead of a blank page', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    render(<ErrorBoundary resetKey="json"><Broken /></ErrorBoundary>)
    expect(screen.getByRole('alert')).toHaveTextContent('当前工具遇到问题')
    expect(screen.getByRole('button', { name: '重新加载工具' })).toBeInTheDocument()
  })
})
```

Append this test to `src/App.test.tsx`:

```tsx
it('clears only personal tool data after confirmation', async () => {
  localStorage.setItem('personal-tools:draft:json', '{"secret":true}')
  localStorage.setItem('unrelated', 'keep')
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  render(<App />)
  await userEvent.click(screen.getByRole('button', { name: /清除本地数据/ }))
  expect(localStorage.getItem('personal-tools:draft:json')).toBeNull()
  expect(localStorage.getItem('unrelated')).toBe('keep')
  expect(screen.getByLabelText('JSON 输入')).toHaveValue('')
})
```

Also add imports to `src/App.test.tsx`:

```tsx
import userEvent from '@testing-library/user-event'
import { beforeEach, vi } from 'vitest'
```

Add inside the existing `describe`:

```tsx
beforeEach(() => localStorage.clear())
```

- [ ] **Step 2: Run the focused tests and verify they fail**

Run:

```bash
npm run test:run -- src/components/ErrorBoundary.test.tsx src/App.test.tsx
```

Expected: FAIL because `ErrorBoundary` does not exist and clearing currently has no confirmation.

- [ ] **Step 3: Implement the application error boundary**

Create `src/components/ErrorBoundary.tsx`:

```tsx
import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  resetKey: string
  children: ReactNode
}

interface State {
  failed: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Tool workspace failed', error, info)
  }

  componentDidUpdate(previousProps: Props) {
    if (previousProps.resetKey !== this.props.resetKey && this.state.failed) {
      this.setState({ failed: false })
    }
  }

  render() {
    if (this.state.failed) {
      return (
        <section className="recovery" role="alert">
          <h1>当前工具遇到问题</h1>
          <p>你的输入仍保存在当前浏览器中。可以重新加载后继续。</p>
          <button className="primary-button" onClick={() => location.reload()}>重新加载工具</button>
        </section>
      )
    }
    return this.props.children
  }
}
```

- [ ] **Step 4: Require confirmation before clearing local drafts**

Import `useState` in `src/App.tsx`:

```tsx
import { useState } from 'react'
```

Import `ErrorBoundary` and add a remount counter inside `App`:

```tsx
import { ErrorBoundary } from './components/ErrorBoundary'

const [storageVersion, setStorageVersion] = useState(0)
const clearData = () => {
  if (!confirm('清除四个工具在当前浏览器中的全部草稿？')) return
  clearPersonalToolsData()
  setStorageVersion((version) => version + 1)
}
```

Replace the tool rendering inside `AppShell` with:

```tsx
<ErrorBoundary resetKey={`${activeTool}:${storageVersion}`}>
  <ActiveTool key={`${activeTool}:${storageVersion}`} />
</ErrorBoundary>
```

- [ ] **Step 5: Add recovery and reduced-motion styles**

Append to `src/styles.css`:

```css
.recovery {
  max-width: 620px;
  padding: 30px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: var(--surface);
  box-shadow: var(--shadow);
}

.recovery p {
  color: var(--muted);
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
}
```

- [ ] **Step 6: Run all unit/component checks and commit**

Run:

```bash
npm run test:run
npm run typecheck
```

Expected: all tests PASS and TypeScript exits with status 0.

Run:

```bash
git add src
git commit -m "feat: add safe recovery and local data clearing"
```

## Task 10: Add production browser verification

**Files:**

- Create: `playwright.config.ts`
- Create: `tests/e2e/tools.spec.ts`

- [ ] **Step 1: Configure Playwright against the production preview**

Create `playwright.config.ts`:

```ts
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1',
    port: 4173,
    reuseExistingServer: !process.env.CI,
  },
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'] } },
  ],
})
```

- [ ] **Step 2: Write browser tests for the critical flows and privacy boundary**

Create `tests/e2e/tools.spec.ts`:

```ts
import { expect, test } from '@playwright/test'

test('formats JSON and switches tools without reloading', async ({ page }) => {
  await page.goto('/#/json')
  await page.getByLabel('JSON 输入').fill('{"ok":true}')
  await page.getByRole('button', { name: '执行格式化' }).click()
  await expect(page.getByLabel('JSON 输出')).toHaveValue('{\n  "ok": true\n}')
  if (await page.getByLabel('选择工具').isVisible()) {
    await page.getByLabel('选择工具').selectOption('base64')
  } else {
    await page.getByRole('button', { name: /打开 Base64/ }).click()
  }
  await expect(page).toHaveURL(/#\/base64$/)
  await expect(page.getByRole('heading', { name: 'Base64' })).toBeVisible()
})

test('keeps sensitive input out of requests and the URL', async ({ page }) => {
  const marker = 'private-marker-7f31'
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await page.goto('/#/json')
  await page.getByLabel('JSON 输入').fill(`{"value":"${marker}"}`)
  await page.getByRole('button', { name: '执行格式化' }).click()
  expect(page.url()).not.toContain(marker)
  expect(requests.some((url) => url.includes(marker))).toBe(false)
})

test('fits the mobile viewport without horizontal overflow', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.startsWith('mobile'), 'mobile-only viewport assertion')
  await page.goto('/#/timestamp')
  const widths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }))
  expect(widths.content).toBeLessThanOrEqual(widths.viewport)
  await expect(page.getByLabel('选择工具')).toBeVisible()
})
```

- [ ] **Step 3: Build before installing/running the browser suite**

Run:

```bash
npm run build
```

Expected: `dist/` is created and the build exits with status 0.

Run:

```bash
npx playwright install chromium
npm run test:e2e
```

Expected: all applicable desktop and mobile tests PASS.

- [ ] **Step 4: Commit browser verification**

Run:

```bash
git add playwright.config.ts tests package.json package-lock.json
git commit -m "test: add production browser verification"
```

## Task 11: Add Nginx deployment configuration and operator documentation

**Files:**

- Create: `nginx/personal-tools.conf`
- Create: `README.md`

- [ ] **Step 1: Add the static-site Nginx configuration**

Create `nginx/personal-tools.conf`:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name tools.your-domain.invalid;

    root /var/www/personal-tools/current;
    index index.html;

    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    location /assets/ {
        try_files $uri =404;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }

    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
}
```

The reserved `.invalid` domain guarantees the example cannot accidentally point at a real host. During deployment, replace only `tools.your-domain.invalid` and the `root` path with the user's actual values, then attach the server's existing HTTPS certificate flow.

- [ ] **Step 2: Add exact build, upload, Nginx, and extension instructions**

Create `README.md`:

```md
# 个人工具箱

一个完全在浏览器本地运行的静态工具网站，包含 JSON、Base64、URL 组件和时间戳转换。

## 本地运行

```bash
npm install
npm run dev
```

## 验证与构建

```bash
npm run test:run
npm run build
npm run test:e2e
```

生产文件位于 `dist/`。

## 部署到现有 Nginx

1. 在服务器创建一个版本目录，例如 `/var/www/personal-tools/releases/2026-07-29/`。
2. 将 `dist/` 内的全部文件上传到该版本目录。
3. 将 `/var/www/personal-tools/current` 软链接切换到新版本目录。
4. 复制 `nginx/personal-tools.conf`，把 `tools.your-domain.invalid` 替换为实际域名，把 `root` 替换为实际 `current` 目录。
5. 按服务器现有方式启用 HTTPS。
6. 检查 Nginx 配置并平滑重载。
7. 访问 `https://实际域名/#/json` 验证站点。

如果只允许个人访问，可在 Nginx 层增加 IP 白名单或 Basic Auth，不需要修改前端。

## 隐私

转换逻辑不调用后端接口。输入草稿仅保存在当前浏览器的 `localStorage`，可以通过侧栏“清除本地数据”删除。

## 新增工具

1. 在 `src/tools/<tool-name>/` 创建纯转换函数、测试和界面组件。
2. 把工具标识加入 `src/state/hashTool.ts` 的 `TOOL_IDS`。
3. 把导航元数据加入 `src/tools/registry.ts`。
4. 把界面组件加入 `src/App.tsx` 的 `toolViews`。
5. 为核心转换、组件操作和移动端入口补充测试。
```

- [ ] **Step 3: Validate the Nginx example without changing the server**

Run when Docker is available locally:

```bash
docker run --rm \
  -v "$PWD/nginx/personal-tools.conf:/etc/nginx/conf.d/default.conf:ro" \
  nginx:alpine nginx -t
```

Expected: `syntax is ok` and `test is successful`. On the real server, run the server's standard `nginx -t` again after placing the file in its normal configuration directory.

- [ ] **Step 4: Run final repository checks**

Run:

```bash
npm run test:run
npm run build
npm run test:e2e
git diff --check
git status --short
```

Expected:

- all unit and component tests PASS;
- TypeScript and Vite production build PASS;
- desktop and mobile Playwright checks PASS;
- `git diff --check` prints nothing;
- `git status --short` lists only the two documentation files until committed.

- [ ] **Step 5: Commit deployment documentation**

Run:

```bash
git add README.md nginx/personal-tools.conf
git commit -m "docs: add Nginx deployment guide"
```

## Task 12: Final acceptance review

**Files:**

- Verify: all application, test, Nginx, and documentation files created by Tasks 1–11.

- [ ] **Step 1: Verify every design requirement against observable behavior**

Run:

```bash
npm run test:run
npm run build
npm run test:e2e
```

Expected: every command exits with status 0.

- [ ] **Step 2: Inspect the production site at desktop and mobile sizes**

Start:

```bash
npm run preview -- --host 127.0.0.1
```

Verify:

- sidebar is visible on desktop and mobile tool selector is visible on narrow screens;
- JSON is the default and malformed input keeps the source;
- Base64 round-trips Chinese and Emoji;
- URL tool states that it handles URL components;
- timestamp output always displays unit and time-zone information;
- copy, clear, example, and keyboard actions work;
- refresh restores tool drafts;
- “清除本地数据” removes drafts after confirmation;
- no request contains tool input or output.

- [ ] **Step 3: Confirm repository cleanliness and record the final commit**

Run:

```bash
git status --short
git log --oneline -8
```

Expected: the worktree is clean and the log contains focused commits from each implementation task.
