# Run text transforms directly from action buttons

## Goal

Paste first, then click format/minify/validate or encode/decode to execute immediately; remove mode plus run duplication.

## Requirements

- JSON exposes Format, Minify, and Validate as immediate actions.
- Base64 and URL expose Encode and Decode as immediate actions with neutral input labels.
- URL Parameters exposes both conversion directions as immediate actions.
- Clicked actions consume current input without depending on a prior mode update.
- Preserve the accepted light workspace, resizing, focus, copy, examples, drafts, and local processing.
- Ctrl/Cmd+Enter repeats the latest action; the initial action is explicitly labelled in the shortcut hint.
- Errors preserve input and clear obsolete output.
- The user subsequently authorized committing, pushing, and deploying this change
  and the previously committed light workspace redesign to tools.hlaotou.com.

## Acceptance Criteria

- [x] Pasted Base64 decodes on the first Decode click after opening the tool.
- [x] JSON actions and both directions of other text tools execute immediately.
- [x] Switching actions preserves source; failures do not leave stale results to copy.
- [x] Desktop/mobile browser flows, tests, typecheck, and build pass.

## Notes

- Keep `prd.md` focused on requirements, constraints, and acceptance criteria.
- Lightweight tasks can remain PRD-only.
- For complex tasks, add `design.md` for technical design and `implement.md` for execution planning before `task.py start`.
