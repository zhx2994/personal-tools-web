# Codebase Patterns for URL Parameters ↔ JSON

## Confirmed Integration Pattern

- `src/state/hashTool.ts` owns the literal tool ID tuple, hash parsing, direct routes and active-tool persistence.
- `src/tools/registry.ts` owns desktop/mobile navigation metadata.
- `src/App.tsx` owns tool-component mapping and the clear-local-data confirmation.
- Each text tool lives under `src/tools/<tool>/` with a component, pure transform module and colocated tests.
- `src/components/TextToolLayout.tsx` supplies labeled editors, `⌘/Ctrl + Enter`, example, clear and copy actions.
- `src/state/storage.ts` stores independent drafts under `personal-tools:draft:<tool-id>`.
- Transform functions return `TransformResult` from `src/domain/result.ts`.

## Confirmed Test Pattern

- Pure functions use Vitest and colocated `*.test.ts` files.
- Tool interactions use Testing Library and colocated `*.test.tsx` files.
- `src/components/AppShell.test.tsx`, `src/App.test.tsx` and `src/state/hashTool.test.ts` cover global integration.
- `tests/e2e/tools.spec.ts` covers same-document navigation, direct hashes, draft restoration, privacy and responsive layout.

## Constraints

- No lint script is configured in `package.json`.
- The application is a client-only React/Vite SPA with no backend or remote conversion path.
- The existing URL tool intentionally handles a single URL component only, so query parsing belongs in a new tool.
- Production deployment must follow `.trellis/spec/frontend/deployment-guidelines.md` and the personal-tools release contract.
