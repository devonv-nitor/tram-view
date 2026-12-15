---
id: TV-0037
status: REVIEW
owner: agent
gatekeeper: human
required_approvals: [code-review, human]
depends_on: []
allowed_paths:
  - "index.html"
  - "src/index.css"
  - "PLAN.md"
  - "Tasks/TV-0037-iphone-safe-area.md"
retry_limit: 2
---

# Keep both iPhone views within the usable screen

The user reports clipped map attribution and pinned vehicle summary corners,
and system blur over content at the top of the installed app. They chose a
shared safe-area frame and an opaque status bar over edge-to-edge map tiles.

## Requirements

1. Inset the whole application once, on all four sides, using the device's
   reported safe area, not assumed phone dimensions. The attribution, map
   controls, expanded panel and complete pinned summary stay inside.
2. Keep content out of the system status region. Request an opaque status
   bar for iPhone Home Screen use; do not hide the clock or disable zoom.
3. Keep the existing map controls, touch icon, routes and overview's internal
   scrolling. A zero-inset viewport should not acquire any new gutter.

## Acceptance

1. Run `npm run lint`, `npm run format:check` and `npm run build`.
2. After remote review, verify on iPhone in Safari and from the Home Screen:
   map attribution is readable, all four pills and their panel fit, the
   overview's bottom Map button and bar clear the corners, and scrolling or
   rotating does not put content under the clock. Check desktop has no gutter.
3. Desktop review cannot verify iOS system chrome. If a standalone device
   test is unavailable, state that explicitly; do not claim the OS blur
   was removed or that device verification passed. No browser automation.
   Merge only on user approval.
