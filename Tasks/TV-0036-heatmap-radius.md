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
out. In the first visual trial, the field washed out at the widest zoom
and was a little too strong one step in. With the wider views retuned,
zoom 14 looks faint compared with its two neighbors.

## Requirements

1. Trial a 36 CSS pixel gradient radius at zoom 11 and 60 px at zoom 12,
   interpolating continuously. Preserve the accepted first-trial radius
   at zoom 13 and the 250 m projection from zoom 15 in. At zoom 14
   add 12 CSS pixels to the previous radius; taper that increase to zero
   at zooms 13 and 15.
2. Draw and cull against the same radius. Zooming must update the held
   snapshot without waiting for another feed event. Keep colors, alpha,
   blur, location, exclusions, layering and toggle behavior unchanged.

## Acceptance

1. Run `node --test tests/heatmap-radius.test.mjs`, `npm run lint`,
   `npm run format:check` and `npm run build`. Cover the widest zoom,
   intermediate taper and unchanged detailed projection.
2. After remote review, compare proxy scale 8192 with its neighbors 4096
   and 16384, retaining the approved wider views at 1024 and 2048:
   halos should extend beyond the markers at low zoom and look familiar
   up close. Toggle Heatmap for comparison. An empty field without
   contributing trams is not visual evidence; report numerical checks
   separately. No browser automation. Merge only after user approval.
