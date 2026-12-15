---
id: TV-0034
status: IN_PROGRESS
owner: agent
gatekeeper: human
required_approvals: [code-review, human]
depends_on: []
allowed_paths:
  - "src/App.tsx"
  - "src/components/MapLayerToggles.tsx"
  - "src/components/TramStatusPanel.tsx"
  - "src/index.css"
  - "src/map/MapView.tsx"
  - "src/map/TramLineOverlay.ts"
  - "src/map/StopDotsLayer.ts"
  - "Docs/ADR/0001-map-library.md"
  - "Docs/digitransit.md"
  - "Tasks/TV-0034-map-control-strip.md"
  - "PLAN.md"
retry_limit: 2
---

# Put four controls in a single row at the bottom of the map

User design (2026-12-15): replace the stacked pills with one stable strip.
Start collapsed. Metro filters the app's map features, not its fleet counts.
See the [map decision](../Docs/ADR/0001-map-library.md) and
[data contract](../Docs/digitransit.md).

## Requirements

1. Keep the count, Heatmap, Routes and Metro pills in that order on one
   bottom-left row above attribution, without moving on disclosure or
   overflowing a 320px-wide phone. Preserve the count pill's live tram
   count, accessible fleet totals and non-live fallback.
2. Tap the persistent count pill to open or close the existing status/legend
   panel directly above. Join its lower left edge to the pill (no seam);
   animate emergence and respect reduced motion. Keep loading, connecting,
   live and full error details accessible. Use native keyboard controls,
   visible focus and accurate expanded/pressed states.
3. Default all three visibility controls on per map mount; no persistence.
   Heatmap and Routes retain existing behavior. Metro off hides all metro
   markers (including unresolved trains and their popups), route lines with
   their casings and metro-only stops. Shared stops remain tram stops.
   Metro contributes nothing to the existing tram-only heatmap. Respect
   Routes, Heatmap and the existing stop zoom floor in any toggle order.
4. Do not filter the status panel, alter subscriptions/requests, change
   basemap tiles, rebuild static geometry on toggle, or affect the vehicle
   overview. Late geometry and new positions must honor current visibility.

## Acceptance

1. Run `npm run lint`, `npm run format:check`, and `npm run build`.
2. After remote review, human checks phone-width fit, fixed row, disclosure
   motion, all labels and keyboard operation on the dev site.
3. With metro in view, switch Metro off/on and combine with Routes off/on
   at z15+: verify vehicles, lines, stops, unchanged fleet counts and no
   stuck popup. Toggle Heatmap independently. Reload to check defaults.
   Basemap artwork is not app overlay evidence. If metro is not live,
   disclose which behavior was code-reviewed only. No scripted browser
   verification or merge before human approval.
