# UI Reference Findings

## Selected Direction

Use a light, compact developer workspace. The implementation should borrow
interaction structure from editor workbenches and visual restraint from mature
developer products, without imitating their branding.

## Verified References

### StyleKit: GitHub Style

Source: <https://www.stylekit.top/styles/github-style>

Applicable traits verified from the page:

- clean grayscale hierarchy with blue/indigo interaction color;
- monospace reserved for code/data;
- subtle borders and compact radii;
- no gradient backgrounds, colorful decoration, oversized rounding, or heavy
  shadows.

Adopt the restraint and hierarchy, not GitHub logos, exact branding, or copied
components. Retain the project's indigo identity instead of switching to GitHub
blue.

### Visual Studio Code: Custom Layout

Source: <https://code.visualstudio.com/docs/configure/custom-layout>

Applicable interaction patterns verified from the official documentation:

- compact workspace density can remove unnecessary spacing;
- editor groups sit side by side and resize through a sash;
- a group can temporarily maximize and then restore;
- toolbar actions belong in the panel header;
- layouts should remain keyboard navigable.

Adopt split resizing, maximize/restore, compact density, and panel-level actions.
Do not reproduce tabs, command palettes, minimaps, or other IDE complexity that
does not serve these text transforms.

### v0: JSON Schema Builder

Source: <https://v0.app/growupanand/chat/json-schema-builder-ui-bzzOoJrehXR>

The public page confirms a split editor/live-preview concept, but the accessible
preview did not expose enough detail to treat its visual design as verified.
Use it only as supporting evidence that paired JSON work benefits from a split
workspace; do not copy its styling or claim unverified behavior.

## Rejected Search Output

The first local `ui-ux-pro-max --design-system` result routed to an FAQ landing
pattern and an OLED dark theme. That result does not fit a light transformation
workspace and was not adopted. The applicable local UX findings were retained:
long content must reflow safely, panels must shrink correctly, focus must stay
visible, and narrow layouts must avoid page-level horizontal overflow.
