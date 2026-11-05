# Redesign text tool workspace

## Goal

Redesign the personal tools interface so large JSON, Base64, URL, and URL
parameter payloads can be read, edited, compared, and transformed comfortably
on desktop while preserving an efficient responsive workflow on smaller screens.

## User Value

- Large text is no longer confined to two small fixed panels surrounded by
  unused page space.
- Users can allocate width to the input or output according to the current job.
- The interface feels like a focused developer utility rather than a long form.
- Shared interaction patterns remain predictable across all text tools.

## Confirmed Current Behavior

- `src/styles.css` caps `.tool-page` at `1180px` and applies up to `72px` of
  workspace padding, leaving substantial unused space on large displays.
- `src/components/TextToolLayout.tsx` is shared by JSON, Base64, URL, and URL
  parameters, so one layout redesign can improve all four tools consistently.
- The two text panels use an equal-width grid, start at `390px` high, and only
  allow vertical textarea resizing.
- At `900px` and below the panels stack vertically.
- The application already uses React, Vite, Lucide icons, hash routes, local
  draft storage, keyboard execution, and browser-only processing.
- The timestamp tool has a separate form layout and should remain functional.

## Requirements

### Workspace layout

- Use substantially more of the available desktop viewport for text workflows.
- Keep navigation available without allowing it to dominate editor width.
- Present input and output as a split workspace on desktop.
- Allow users to adjust the input/output width with an accessible divider or
  equivalent explicit controls.
- Provide a clear way to focus one panel when maximum reading/editing space is
  needed, and a way to restore the split view.
- Keep actions available without forcing users to scroll past long editors.
- Stack panels and controls cleanly on narrow screens without horizontal page
  overflow.

### Large-content usability

- Give text panels a viewport-aware working height rather than a small fixed
  starting box.
- Keep each panel's long content independently scrollable.
- Preserve monospace readability, whitespace, selection, copying, and original
  transformation semantics.
- Keep errors close to the relevant workspace and visible without destroying
  the user's input.
- Avoid expensive editor dependencies unless native controls cannot meet the
  accepted interaction requirements.

### Visual system

- Use a light professional developer-workspace direction selected by the user:
  quiet grayscale surfaces, restrained indigo interaction color, compact
  hierarchy, subtle borders, and no decorative gradients or heavy shadows.
- Establish one coherent developer-workspace visual direction across the shell,
  navigation, tool header, controls, panels, empty/error states, and timestamp
  surface.
- Preserve strong contrast, visible focus, 44px touch targets, reduced-motion
  behavior, and meaningful Lucide icons.
- Do not add decorative motion, marketing sections, or generic dashboard cards
  that compete with the editor.

### Compatibility and preservation

- Preserve all existing tools, hash routes, local draft behavior, clear-data
  behavior, transformations, copy actions, examples, and keyboard shortcuts.
- Avoid sending user content to external services.
- Preserve unrelated worktree files and avoid broad dependency changes.

## Acceptance Criteria

- [ ] At a 1440px desktop viewport, the text workspace visibly uses the
      available width and no longer leaves the current oversized gutters.
- [ ] Input and output appear side by side on desktop and their width allocation
      can be changed without reloading or losing content.
- [ ] Either panel can enter and exit a focused wide mode with keyboard-visible
      controls and correct accessible names.
- [ ] Large JSON/Base64 content remains independently scrollable in each panel;
      the action controls stay practical to reach.
- [ ] At 375px and 768px widths the layout has no page-level horizontal overflow,
      all primary actions remain usable, and panels stack sensibly.
- [ ] JSON, Base64, URL, and URL Parameters share the redesigned text workspace.
- [ ] Timestamp remains fully usable and visually consistent with the new shell.
- [ ] Existing unit/component tests pass; new layout interaction tests cover
      resize/focus behavior where practical.
- [ ] Type-check and production build pass.
- [ ] Real-browser verification covers desktop, tablet, mobile, keyboard focus,
      long JSON, long Base64, error feedback, copy, and representative existing
      tool navigation.

## Out of Scope

- Replacing textareas with a full IDE/code editor unless planning evidence shows
  a concrete need.
- Changing transformation algorithms, adding server-side processing, or adding
  accounts/cloud sync.
- Adding unrelated tools or changing production infrastructure.
- Deploying to production before the redesign passes project review and release
  gates.

## Product Decision

- The user selected a light professional workspace rather than a dark
  code-editor-first theme.
