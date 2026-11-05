# Validation Evidence

## Automated Checks

- `npm run test:run`: 15 files, 70 tests passed.
- `npm run typecheck`: passed.
- `npm run build`: passed.
- `npm run test:e2e`: 16 desktop/mobile tests passed.
- `git diff --check`: passed.
- No lint script is configured in `package.json`.

## Independent Review

- Verified shared implementation across JSON, Base64, URL, and URL Parameters.
- Verified separator ARIA values, keyboard controls, pointer capture, 25–75%
  bounds, drag result, and double-click reset.
- Verified input/output focus and restore without content or split-ratio loss.
- Increased mode/copy/focus controls to at least 44×44px.
- Added 768px and 1024px shell-boundary regression coverage.
- Confirmed no dependency, transform, route, draft-storage, or privacy change.

## Real Browser Visual QA

Synthetic long JSON and Base64 data were exercised in local Chromium at:

| Viewport | Result |
|---|---|
| 1440×900 | 1156px resizable editor grid, 570px panels, focused output mode verified |
| 1024×768 | Desktop sidebar retained, 740px split grid, Base64 workflow verified |
| 768×1024 | Top navigation used, full 768px workspace, 736px stacked panels |
| 375×812 | No horizontal overflow, usable stacked editors and timestamp form |

At every size, document `scrollWidth` equaled `clientWidth`; no console or page
errors were observed. The first 768px screenshot exposed a cramped sidebar and
vertically wrapped segmented label. The shell breakpoint was raised to 840px,
`white-space: nowrap` was added to segmented actions, and repeated screenshots
confirmed the correction.
