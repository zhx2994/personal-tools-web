# Personal Tools Site Technical Design

## Architecture

Use a Vite + React + TypeScript static SPA. The application has four boundaries:

1. An application shell owns navigation, responsive layout, privacy messaging, and local-data clearing.
2. A tool registry owns the visible tool list and metadata.
3. Each tool owns its own interface and local draft state.
4. Pure conversion modules accept explicit inputs and return a shared success/error contract.

The browser is the only runtime required for conversion. Nginx serves the generated static files and optionally enforces private access.

## Modules and Responsibilities

- `src/domain/result.ts`: stable success/error union used by all transforms.
- `src/state/hashTool.ts`: hash parsing, current-tool persistence, and navigation hook.
- `src/state/storage.ts`: scoped local draft storage and cleanup.
- `src/components/AppShell.tsx`: desktop sidebar and mobile selector.
- `src/components/TextToolLayout.tsx`: common text-tool interaction contract.
- `src/components/CopyButton.tsx`: clipboard feedback and recovery.
- `src/components/ErrorBoundary.tsx`: tool-level failure recovery.
- `src/tools/<tool>/`: colocated pure transform, tests, and interface.
- `src/tools/registry.ts`: metadata source for navigation.

## Data Flow

Text tools:

`browser-local draft → UI validation → pure transform → success value or structured error → output/feedback`

Timestamp:

`persisted timestamp draft → explicit unit/time-zone conversion → seconds + milliseconds + ISO value → localized display`

Navigation:

`hash route → validated ToolId → active component`, with last active tool as a fallback only when the hash is absent.

No input or output is written to network requests, routes, document metadata, or server storage.

## Contracts

Every pure transform returns:

```ts
type TransformResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: { code: string; message: string; line?: number; column?: number } }
```

The UI must not throw expected validation errors. It preserves the previous valid output when a transform returns failure.

Hash routes accept only `json`, `base64`, `url`, and `timestamp`. Unknown hashes fall back to JSON.

Browser storage keys start with `personal-tools:`. Global clearing removes only keys with that prefix.

## Compatibility

- Target modern evergreen desktop and mobile browsers with `TextEncoder`, `TextDecoder`, Clipboard API, `localStorage`, and ES2022 support.
- Use standard Base64 only in the MVP.
- Use URL-component semantics, not whole-URL rewriting.
- Use explicit `datetime-local` fields and calendar round-trip validation instead of natural-language date parsing.
- Build output is static and requires no Node.js runtime on the production server.

## Error and Recovery Design

- Expected input failures render next to the relevant work area.
- The source and previous successful output remain intact after failure.
- Clipboard denial provides a manual-copy message.
- The error boundary replaces only the active workspace and offers reload.
- Local-data clearing requires confirmation and remounts the current tool after scoped deletion.

## Accessibility and Responsive Design

- Every control has a visible or screen-reader label.
- All actions are keyboard reachable and have visible focus.
- Status is conveyed through text in addition to color.
- Desktop uses a fixed sidebar and two-column editors.
- Narrow layouts use a sticky tool selector and stacked editors.
- Touch actions have at least a 44-pixel minimum dimension.
- Reduced-motion preference disables nonessential motion.

## Validation Strategy

- Vitest unit tests cover all pure conversions and storage/hash helpers.
- React Testing Library covers shell switching, error preservation, copy state, clearing, and timestamp behavior.
- Playwright runs production-build flows on desktop Chromium and a mobile Chromium profile.
- Privacy verification records requests and checks that a unique submitted marker never leaves the page.
- Final validation runs tests, type checks, production build, browser tests, and whitespace checks.

## Deployment and Rollback

Nginx serves a versioned static release directory through a stable `current` link. `index.html` is not long-cached; content-hashed assets are immutable. Deployment validates Nginx before a graceful reload.

Rollback switches `current` back to the previous release directory and reloads Nginx. Because the application has no server state or schema, rollback requires no data migration.

## Trade-offs

- Hash routing avoids Nginx route coupling while preserving shareable tool links.
- Local drafts improve daily speed but are device-specific and intentionally not synchronized.
- React adds modest bundle overhead but provides clear extension boundaries and testable components.
- Avoiding a backend maximizes privacy and simplifies deployment, while deferring accounts and cloud history.
