# Personal Tools Site Implementation Checklist

## Source Plan

The authoritative code-level steps and complete snippets are in:

`docs/superpowers/plans/2026-07-29-personal-tools-site.md`

Implement in the order below. Each item ends with focused validation and a focused commit.

## Ordered Tasks

- [ ] 1. Bootstrap Vite, React, TypeScript, Vitest, Testing Library, Playwright, and the initial smoke test.
- [ ] 2. Add the shared transform result type and test-driven JSON formatting, minifying, validation, and error positioning.
- [ ] 3. Add test-driven UTF-8 standard Base64 and URL-component transforms.
- [ ] 4. Add test-driven timestamp/date-time conversion with seconds, milliseconds, UTC, local time, and calendar validation.
- [ ] 5. Add tested hash navigation, last-tool restoration, generic browser-local drafts, and scoped cleanup.
- [ ] 6. Add the responsive application shell, tool registry, desktop sidebar, and mobile selector.
- [ ] 7. Add the shared text-tool layout, clipboard feedback, and JSON/Base64/URL interfaces.
- [ ] 8. Add the timestamp interface, live current time, copy/example/clear/keyboard actions, and connect all tools.
- [ ] 9. Add the application error boundary, confirmed local-data clearing, remount behavior, and reduced-motion support.
- [ ] 10. Add production Playwright verification for desktop, mobile, navigation, conversions, privacy, and overflow.
- [ ] 11. Add Nginx configuration and operator documentation.
- [ ] 12. Run the full acceptance review and confirm a clean worktree.

## Required Validation

Run after each relevant task:

```bash
npm run test:run
npm run typecheck
```

Run before final acceptance:

```bash
npm run test:run
npm run build
npm run test:e2e
git diff --check
git status --short
```

Expected final state:

- all unit and component tests pass;
- TypeScript reports no errors;
- Vite emits `dist/`;
- desktop and mobile Playwright projects pass;
- no private marker appears in a request or route;
- the Nginx example validates;
- the worktree is clean after focused commits.

## Review Gates

- Review pure-transform contracts after Tasks 2–4 before building interfaces.
- Review navigation and persistence after Task 5 before shell integration.
- Review the complete UI after Task 9 before browser automation.
- Run full Trellis quality verification after Task 12 and before the final commit.

## Risk and Rollback Points

- Dependency incompatibility: keep `package-lock.json`; revert only the bootstrap commit if installation or test-runtime compatibility cannot be resolved.
- Browser API differences: centralize Clipboard API failure handling and Base64 UTF-8 behavior; revert the owning focused commit if a browser regression appears.
- Timestamp ambiguity: never infer non-10/non-13-digit units; preserve explicit unit selection.
- Nginx rollout: deploy to a versioned directory and switch a stable `current` link only after validation; rollback by restoring the previous link.
- Production server access is not part of implementation. The repository provides artifacts and instructions; deployment credentials and final domain values remain user-controlled.

## Pre-Start Checks

- [ ] `prd.md`, `design.md`, and `implement.md` have been reviewed by the user.
- [ ] `implement.jsonl` and `check.jsonl` contain real context entries.
- [ ] The task validates with `task.py validate`.
- [ ] The task remains in `planning` until the user explicitly approves this final summary.
