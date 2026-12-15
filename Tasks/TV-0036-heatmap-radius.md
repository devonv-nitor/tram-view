---
id: TV-0036
status: REVIEW
owner: agent
gatekeeper: human
required_approvals: [code-review, human]
depends_on: []
allowed_paths:
  - "src/map/PunctualityHeatmap.ts"
  - "src/map/constants.ts"
  - "tests/heatmap-radius.test.mjs"
  - "Docs/digitransit.md"
  - "Tasks/TV-0036-heatmap-radius.md"
  - "PLAN.md"
retry_limit: 2
---

# Widen punctuality halos at network-overview zooms

The current 250 m radius shrinks underneath the tram markers when zoomed
out. The user chose an 84 CSS pixel radius at the widest zoom as the first
visual trial, preserving the existing close-up view.

## Requirements

1. At zoom 11 use an 84 CSS pixel gradient radius. Interpolate continuously
   to the existing 250 m projected radius at zoom 14 (about 52 px in Helsinki).
   From zoom 14 in, retain the previous projection exactly.
2. Draw and cull against the same radius. Zooming must update the held
   snapshot without waiting for another feed event. Keep colors, alpha,
   blur, location, exclusions, layering and toggle behavior unchanged.

## Acceptance

1. Run `node --test tests/heatmap-radius.test.mjs`, `npm run lint`,
   `npm run format:check` and `npm run build`. Cover the widest zoom,
   intermediate taper and unchanged detailed projection.
2. After remote review, compare zoom 11, 13 and 14+ on the local site:
   halos should extend beyond the markers at low zoom and look familiar
   up close. Toggle Heatmap for comparison. An empty field without
   contributing trams is not visual evidence; report numerical checks
   separately. No browser automation. Merge only after user approval.
