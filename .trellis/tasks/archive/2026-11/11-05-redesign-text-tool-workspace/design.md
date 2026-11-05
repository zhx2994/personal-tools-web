# Text Tool Workspace Redesign

## Architecture and Boundaries

The redesign remains inside the current React/Vite application and uses the
existing CSS and Lucide dependency. It changes presentation and local layout
state only; transformation functions, hash routing, draft storage, privacy
behavior, and production infrastructure remain unchanged.

Primary implementation surfaces:

- `src/components/AppShell.tsx` — compact application chrome and navigation.
- `src/components/TextToolLayout.tsx` — shared text-tool workbench, splitter,
  focus mode, panel toolbar, actions, and accessible state.
- `src/styles.css` — tokens, full-width workbench layout, responsive behavior,
  interaction states, and timestamp visual alignment.
- focused component tests and Playwright acceptance coverage.

JSON, Base64, URL, and URL Parameters inherit the redesign through
`TextToolLayout`. Avoid separate copies of the same layout logic.

## Visual System

### Direction

Light professional developer workspace: compact, precise, and content-first.
The memorable element is the large paired editor surface; surrounding chrome
stays quiet.

### Tokens

| Role | Value | Use |
|---|---|---|
| Canvas | `#f5f7fa` | application background |
| Surface | `#ffffff` | panels and navigation |
| Surface subtle | `#f1f4f8` | inactive controls and panel headers |
| Ink | `#182230` | primary text |
| Muted | `#667085` | descriptions and metadata |
| Border | `#d7dee8` | structural separation |
| Border strong | `#b8c2d1` | splitter and active boundaries |
| Accent | `#514fd7` | primary actions and active navigation |
| Accent soft | `#eeedff` | selected states |
| Danger | `#b42318` | validation errors |
| Focus | `rgba(81, 79, 215, 0.34)` | visible keyboard ring |

Use system sans-serif for chrome and the current system monospace stack for
payloads. Do not add web-font network requests. Use mostly 6–10px radii, 1px
borders, and minimal shadow only where layer separation needs it.

## Desktop Layout

```text
┌──────────────┬───────────────────────────────────────────────────────┐
│ compact nav  │ JSON  description                  local-only status │
│              ├───────────────────────────────────────────────────────┤
│ tools        │ mode controls  Run  Example  Clear  shortcut         │
│              ├───────────────────────────┬───────────────────────────┤
│              │ Input  count  [maximize]  ║ Output count [maximize]  │
│ privacy      │                           ║                           │
│ clear data   │ viewport-height editor    ║ viewport-height editor   │
└──────────────┴───────────────────────────┴───────────────────────────┘
```

- Reduce the sidebar from 272px to approximately 232–240px.
- Reduce workspace gutters to 16–24px and remove the `1180px` text-tool cap.
- Keep the tool heading compact and left aligned; do not use a 50px marketing
  headline inside an operational screen.
- Place modes and actions in a compact toolbar immediately above the editors.
- Use a two-column grid whose ratio is controlled by local state and a 10–12px
  interactive separator target.
- Editor working height should be viewport-aware, with a practical minimum near
  480px on desktop and a maximum governed by the viewport rather than page
  growth. Each textarea scrolls independently.

## Splitter Contract

- Use a native pointer-driven separator with `role="separator"`,
  `aria-orientation="vertical"`, `aria-valuemin`, `aria-valuemax`, and
  `aria-valuenow`.
- Constrain the split to 25–75% so neither panel becomes unusable.
- Arrow Left/Right adjusts in small steps; Shift+Arrow adjusts in larger steps;
  Home/End select the safe extremes; double-click restores 50/50.
- Pointer capture keeps dragging stable outside the sash.
- Split ratio is local visual state and does not modify tool payload drafts.
- Do not add a third-party split-pane package for this limited interaction.

## Panel Focus Contract

- Each panel header contains a clearly labelled maximize/restore icon button.
- Focusing input hides output; focusing output hides input; restoring returns to
  the previous split ratio without content loss.
- Focused mode uses the full editor region, not browser Fullscreen API, so it
  remains predictable and permission-free.
- Copy belongs in the output panel header; the primary transform stays in the
  shared toolbar.
- Show lightweight character counts as information, not hard limits.

## Responsive Contract

- Above approximately 960px: resizable side-by-side panes.
- Below approximately 960px: hide the separator and stack input above output;
  use a shorter but still substantial panel height.
- At 760px and below: keep the existing mobile header concept, make the toolbar
  horizontally wrapping or scroll-safe, and keep controls at least 44px high.
- At 375px: no page-level horizontal scroll; long labels and tokens may wrap,
  while payloads scroll inside their textareas.
- Panel focus remains available on narrow screens and shows one panel at a time.

## Accessibility and Interaction

- Preserve visible focus and add accessible names/titles for icon actions.
- Splitter keyboard controls must not steal normal textarea arrow keys.
- Keep labels programmatically associated with textareas.
- Announce transform errors through the existing alert role and keep source text
  unchanged.
- Respect `prefers-reduced-motion`; only use short color/border transitions tied
  to direct interaction.
- Use Lucide icons already in the project; no emoji UI icons.

## Compatibility and Rollback

- Existing `TextToolLayout` props remain sufficient unless an additive prop is
  required; tool transform components should not each acquire layout state.
- A CSS/React rollback restores the previous shared layout without data
  migration because payload storage format is unchanged.
- The timestamp tool receives only shell/token/card alignment, not a functional
  rewrite.
- Production deployment is a separate post-acceptance action and is not part of
  this implementation task unless explicitly requested later.

## Trade-offs

- Native textareas preserve performance, selection, browser behavior, and zero
  dependency cost; syntax highlighting and folding remain out of scope.
- A custom small splitter requires careful pointer/keyboard testing but avoids a
  new package and is sufficient for two panes.
- A light theme suits the user's choice and current product identity; optional
  dark mode is deferred rather than doubling the token/verification scope.
