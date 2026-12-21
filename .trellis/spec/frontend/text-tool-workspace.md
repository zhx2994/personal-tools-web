# Shared Text Tool Workspace

> Executable contract for large text transformation tools that use paired input
> and output surfaces.

## 1. Scope / Trigger

Use this contract when adding or changing a tool built on
`src/components/TextToolLayout.tsx`, currently JSON, Base64, URL, and URL
Parameters. It prevents tools from drifting into separate form layouts and
prevents large payloads from being trapped in fixed, narrow textareas.

## 2. Signatures

The shared component owns presentation and local layout state. Tool modules own
only transform state and behavior.

```ts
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
```

Do not add separate split/focus state to individual tools. Add a shared prop only
when the tool contract genuinely differs and the behavior remains reusable.

## 3. Contracts

| Area | Requirement |
|---|---|
| Shell navigation | Sticky 60px top bar with Home breadcrumb, `⌘K` command palette switcher, pin toggle, and clear-data button; no permanent sidebar eating desktop workspace width |
| Split layout | Resizable input/output columns above 960px |
| Narrow layout | Stacked panels at 960px and below; no page-level horizontal overflow |
| Split bounds | Input ratio is clamped to 25–75%; double-click resets to 50% |
| Split keyboard | Left/Right changes 2%; Shift changes 10%; Home/End selects safe bounds |
| Separator semantics | `role="separator"`, vertical orientation, min/max/now/value text, keyboard focus |
| Focus mode | Input or output can occupy the editor region and restore without payload loss |
| Editor height | Viewport-aware desktop height; independently scrollable payload surfaces |
| Touch target | Mode, copy, focus, topbar icon, and primary action controls are at least 44×44px |
| Data | Layout state never changes transform values, routes, stored drafts, or privacy behavior |
| Transform actions | Each named button executes immediately on current input; only the active/last action uses primary black ink styling while peers remain crisp secondary buttons |
| Input labels | Bidirectional tools use neutral input/result labels so users can paste either representation first |
| Shortcut | Ctrl/Cmd+Enter repeats the last action; `shortcutLabel` explicitly names it |
| Dependencies | Use React, CSS, and existing Lucide icons; no split-pane/editor package by default |

## 4. Validation & Error Matrix

| Condition | Required behavior |
|---|---|
| Pointer moves outside separator | Pointer capture retains the drag until up/cancel |
| Pointer requests less than 25% or more than 75% | Clamp to the safe bound |
| Browser width drops to 960px or below | Hide separator and stack panels |
| Browser width drops to 840px or below | Hide sidebar and expose mobile/top tool selection |
| A panel is focused | Hide the other panel; restore the prior split state on exit |
| Transform fails | Preserve input, clear obsolete output, and announce the error with `role="alert"` |
| Payload is very long | Scroll inside its textarea; do not widen the document |
| Reduced motion is requested | Avoid nonessential transitions and animation |

## 5. Good / Base / Bad Cases

- Good: 1440px shows a large paired editor, draggable and keyboard-operable
  separator, panel-level copy/focus controls, and independent long-content
  scrolling.
- Base: 1024px retains the compact sidebar and usable paired editor with both
  panels above their minimum width.
- Good narrow: 768px uses the full-width top header and stacked 736px-wide
  editors; 375px keeps all actions reachable without page overflow.
- Bad: keep a 236px sidebar at 768px, allow Chinese mode labels to wrap one
  character per line, make the divider mouse-only, or render each text tool with
  copied layout code.

## 6. Tests Required

- Component: separator exposes min/max/current ARIA values and responds to
  Arrow, Shift+Arrow, Home, End, and double-click reset.
- Component: input/output focus and restore preserve values and visibility.
- E2E desktop: drag to a known ratio, assert the ARIA value, reset to 50%, and
  verify 44px action targets.
- E2E boundary: at 768px the sidebar is hidden, top selection is visible,
  workspace spans the viewport, and segmented labels do not wrap vertically; at
  1024px the sidebar returns.
- E2E long content: document `scrollWidth <= clientWidth` for JSON and URL
  Parameters; textareas remain independently scrollable.
- Regression: all tool transforms, routes, drafts, copy, errors, timestamp, and
  local-only request checks continue to pass.
- Direct actions: paste Base64 into a freshly opened tool, click Decode once,
  assert the decoded result and unchanged input, and verify subsequent Encode
  uses that explicit action instead of stale React mode state. Check the same
  behavior for JSON and both URL conversion tools.

## 7. Wrong vs Correct

### Wrong

```tsx
// Per-tool fixed layout: duplicates behavior and wastes wide screens.
<div className="tool-card">
  <textarea style={{ width: 480, height: 390 }} />
  <textarea style={{ width: 480, height: 390 }} />
</div>
```

### Correct

```tsx
<TextToolLayout
  title="JSON"
  inputLabel="JSON 输入"
  outputLabel="JSON 输出"
  input={input}
  output={output}
  onInputChange={setInput}
  onRun={run}
  onClear={clear}
  onExample={example}
  shortcutLabel="格式化"
  actions={[{ label: '格式化', onRun: run }]}
/>
```

The shared component supplies responsive split, accessible resizing, focus
mode, panel actions, and large-content behavior once for every text tool.
