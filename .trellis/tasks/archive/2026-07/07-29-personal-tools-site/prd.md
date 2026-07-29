# Build personal tools website

## Goal

Build a fast, private-by-default personal tool website for daily conversion tasks. The first version must run entirely in the browser, deploy as static files behind the user's existing Nginx and domain, and remain easy to extend if the site is later shared publicly.

## User Value

- Replace scattered online converters with one trusted workspace.
- Keep pasted JSON, encoded text, URLs, and timestamps off third-party servers.
- Reach each frequent operation in one or two actions.
- Add future tools without restructuring the whole application.

## Confirmed Product Decisions

- Primary user: the site owner; public sharing is deferred but supported by the architecture.
- MVP tools: JSON, Base64, URL component, and timestamp conversion.
- UX: “quiet workspace” with a fixed desktop sidebar and compact mobile selector.
- Navigation: single-page switching with stable hash routes.
- Technology: Vite, React, and TypeScript, built as static files for Nginx.
- Storage: tool drafts and the last active tool are browser-local only.
- Processing: no conversion input or output is sent over the network.

## Requirements

### R1 — Application shell

- Display the site name “个人工具箱”.
- Show JSON, Base64, URL, and timestamp tools in a fixed desktop sidebar.
- Replace the sidebar with an accessible tool selector on narrow screens.
- Open JSON on first use.
- Keep the current tool in a stable route: `/#/json`, `/#/base64`, `/#/url`, or `/#/timestamp`.

### R2 — Shared tool behavior

- Tool switching must not reload the page.
- Text tools use a consistent input, operation, output, copy, example, and clear workflow.
- `Ctrl+Enter` and `Cmd+Enter` run the current operation.
- Failed conversion preserves the source and the previous valid output.
- Clipboard failures have a readable recovery message.
- The interface states that all processing happens in the current browser.

### R3 — JSON

- Format valid JSON with two-space indentation.
- Minify valid JSON.
- Validate JSON without changing it.
- Report readable syntax errors and include line/column data when reliably available.
- Never silently repair invalid JSON.

### R4 — Base64

- Encode UTF-8 text to standard Base64.
- Decode standard Base64 to UTF-8 text.
- Round-trip Chinese and Emoji.
- Reject invalid characters, padding, and non-UTF-8 decoded bytes.
- Do not silently reinterpret URL-safe Base64 in the MVP.

### R5 — URL component

- Encode and decode with URL-component semantics.
- Correctly handle Chinese, spaces, and common query characters.
- Clearly state that the tool does not parse or rewrite an entire URL.
- Report invalid percent sequences without modifying the source.

### R6 — Timestamp

- Show a live current time.
- Convert timestamps to date/time and date/time to timestamps.
- Auto-detect exactly 10-digit seconds and 13-digit milliseconds values.
- Require an explicit unit for ambiguous timestamp lengths.
- Display seconds, milliseconds, and the selected time zone in every successful result.
- Support local time and UTC.
- Provide copy, current-time, example, clear, and keyboard actions.

### R7 — Privacy and persistence

- Store only tool drafts, last active tool, and local preferences under the `personal-tools:` browser-storage prefix.
- Put no user input or output in URLs, document titles, or requests.
- Provide a confirmed “clear local data” action that leaves unrelated browser keys intact.
- Make application-level authentication optional at Nginx rather than part of the MVP.

### R8 — Quality and deployment

- Support keyboard operation, visible focus, labeled controls, non-color-only feedback, reduced motion, and mobile touch targets.
- Prevent long JSON, text, and URLs from causing horizontal page overflow.
- Cover pure transforms with unit tests and critical UI flows with component tests.
- Verify desktop and mobile production behavior with browser tests.
- Produce a static `dist/` directory.
- Provide an Nginx example, build instructions, upload instructions, HTTPS handoff notes, and optional Basic Auth guidance.

## Acceptance Criteria

- [ ] AC1: On first visit, JSON opens in the quiet-workspace layout; desktop and mobile navigation can open all four tools without a page reload.
- [ ] AC2: Refreshing restores the active route and each tool's browser-local draft.
- [ ] AC3: JSON format, minify, and validate behavior passes the valid, Unicode, empty, and malformed-input tests.
- [ ] AC4: Base64 round-trips Chinese and Emoji and rejects invalid standard Base64 or invalid UTF-8.
- [ ] AC5: URL-component conversion round-trips Chinese, spaces, `&`, `=`, `?`, and `#`, and rejects incomplete percent encoding.
- [ ] AC6: Timestamp conversion handles seconds, milliseconds, UTC, local time, invalid dates, ambiguous units, and out-of-range input with explicit labels.
- [ ] AC7: Copy, example, clear, current-time, and keyboard actions work where defined; errors preserve user work.
- [ ] AC8: Clearing local data removes only `personal-tools:` keys and visibly resets the current tool.
- [ ] AC9: Browser verification finds no request or URL containing a submitted private marker.
- [ ] AC10: Desktop and mobile production views have no horizontal overflow and meet the defined accessibility behaviors.
- [ ] AC11: Unit/component tests, TypeScript checks, production build, and Playwright checks all pass.
- [ ] AC12: The documented Nginx configuration validates and the static site can be served from the configured domain and root directory.

## Out of Scope

- Accounts, registration, application-owned authentication, or cloud sync
- Server-side conversion APIs or a database
- Conversion history
- File uploads or bulk file processing
- JWT, hash, regex, UUID, color, or other additional tools
- Analytics, advertising, or feedback collection
- URL-safe Base64 auto-repair
- Automated access to or mutation of the user's production server

## Technical Notes

- The approved product design is recorded in `docs/superpowers/specs/2026-07-29-personal-tools-site-design.md`.
- The detailed task-by-task plan is recorded in `docs/superpowers/plans/2026-07-29-personal-tools-site.md`.
- Actual domain, server root, and certificate details are deployment inputs; the repository ships a safe reserved-domain example.
