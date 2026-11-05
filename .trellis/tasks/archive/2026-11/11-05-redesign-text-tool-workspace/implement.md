# Implementation Plan

## 1. Establish the shared workbench

- Refactor `TextToolLayout` so modes/actions form a compact toolbar.
- Add local split ratio and focused-panel state in the shared component.
- Implement accessible pointer and keyboard splitter behavior.
- Move output copy and panel focus actions into panel headers without removing
  existing transform/example/clear behavior.
- Add stable accessible labels and character counts.

## 2. Apply the visual system

- Update global tokens to the approved light professional workspace palette.
- Compact the sidebar, tool header, navigation rows, and workspace gutters.
- Remove the text-tool width cap and create a viewport-aware editor region.
- Replace oversized radii/heavy shadows with structural borders and restrained
  elevation.
- Align timestamp fields/results and recovery/error states with the same tokens.

## 3. Responsive behavior

- Keep resizable columns on wide screens.
- Hide the separator and stack panels below the desktop breakpoint.
- Make toolbar/actions safe at 768px and 375px.
- Verify focus mode, copy, navigation, and clear-data controls at narrow widths.

## 4. Automated validation

- Add component tests for accessible splitter semantics and keyboard resizing.
- Add tests for input/output maximize and restore without payload loss.
- Preserve all existing JSON/Base64/URL/URL Parameter and AppShell tests.
- Run:

```bash
npm run test:run
npm run typecheck
npm run build
npm run test:e2e
```

## 5. Visual verification

- Start the real Vite application and inspect at 1440×900, 1024×768, 768×1024,
  and 375×812.
- Exercise long JSON and long Base64 in split and focused modes.
- Drag and keyboard-adjust the divider; verify 25–75% bounds and reset.
- Check direct hash routes, error state, copy feedback, keyboard focus order,
  no page-level horizontal overflow, console errors, and representative
  timestamp behavior.
- Capture screenshots before final acceptance and correct observed issues.

## Risk and Rollback Points

- Splitter pointer math can break after viewport changes; compute against the
  live container rectangle and clamp every update.
- Sticky toolbars can obscure focus at small heights; verify zoom and keyboard
  navigation before retaining sticky positioning.
- Shared component changes affect four tools; run all component and browser
  flows rather than testing JSON alone.
- If accessible drag behavior is unreliable, retain keyboard-safe preset width
  buttons as a fallback rather than shipping a mouse-only separator.
