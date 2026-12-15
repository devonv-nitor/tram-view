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
and was a little too strong one step in. Zoom 13 and above looked good.

## Requirements

1. Trial a 36 CSS pixel gradient radius at zoom 11 and 60 px at zoom 12,
   interpolating continuously. Preserve the accepted first-trial radius
   from zoom 13 onward, including the 250 m projection from zoom 14 in.
2. Draw and cull against the same radius. Zooming must update the held
   snapshot without waiting for another feed event. Keep colors, alpha,
   blur, location, exclusions, layering and toggle behavior unchanged.

## Acceptance

1. Run `node --test tests/heatmap-radius.test.mjs`, `npm run lint`,
   `npm run format:check` and `npm run build`. Cover the widest zoom,
   intermediate taper and unchanged detailed projection.
2. After remote review, compare proxy scales 1024, 2048 and 4096 (zoom
   11, 12 and 13) and closer views on the local site:
   halos should extend beyond the markers at low zoom and look familiar
   up close. Toggle Heatmap for comparison. An empty field without
   contributing trams is not visual evidence; report numerical checks
   separately. No browser automation. Merge only after user approval.
