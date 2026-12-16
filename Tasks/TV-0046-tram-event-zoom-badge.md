---
id: TV-0046
status: REVIEW
owner: agent
gatekeeper: human
required_approvals: [code-review, human]
depends_on: []
allowed_paths:
  - "PLAN.md"
  - "Tasks/TV-0046-tram-event-zoom-badge.md"
  - "Docs/ADR/0001-map-library.md"
  - "src/components/TramStatusPanel.tsx"
  - "src/map/TramEventParticles.ts"
  - "src/index.css"
retry_limit: 2
---

# Show when the map is zoomed in enough for tram events

The user wants to tell when tram events can appear without waiting for a
live event. [ADR 0001](../Docs/ADR/0001-map-library.md) owns the cue and map
controls.

## Requirements

1. Show a non-interactive “✦ Tram events” badge beside the zoom controls at
   the existing particle zoom threshold, and hide it below that threshold.
   The badge indicates zoom eligibility, not receipt of an event.
2. Add “Zoom in to see tram events.” to Help. Keep the existing legend and
   five pills. Do not change particle visuals or event subscriptions.

## Acceptance

1. Run lint, format check and build, then remote code review.
2. In the local app at phone width, zoom up from 16 to 17 then back out.
   Verify that the badge appears immediately without an event and goes
   away when zooming out, and that zoom buttons still work. Verify the
   Help hint. No browser automation; merge only after approval.
