---
id: TV-0045
status: REVIEW
owner: agent
gatekeeper: human
required_approvals: [code-review, human]
depends_on: []
allowed_paths:
  - "PLAN.md"
  - "Tasks/TV-0045-tram-event-particles.md"
  - "Docs/ADR/0001-map-library.md"
  - "Docs/ADR/0002-data-transport.md"
  - "src/lib/hfp.ts"
  - "src/lib/mqtt.ts"
  - "src/map/MapView.tsx"
  - "src/map/TramMarkers.ts"
  - "src/map/TramEventParticles.ts"
  - "src/index.css"
  - "tests/mqtt-subscriptions.test.mjs"
retry_limit: 2
---

# Prototype particles for visible tram events

The user wants a playful cue for real stop and door events and selected
all visible trams at close zoom. See the [map decision](../Docs/ADR/0001-map-library.md)
and [transport decision](../Docs/ADR/0002-data-transport.md).

## Requirements

1. At zoom 17 and above, show a short-lived cue anchored at the visible
   tram marker: stop sign on `arr`, open and closed door on `doo` and `doc`,
   green light on `dep`. No popup selection, no metro, and no inferred
   events. The cues rise straight up from the marker without sideways drift
   and do not take input or receive accessibility focus.
2. Limit the number of active cues; skip duplicate and stale reports.
   Keep the cues stationary when reduced motion is requested.
3. Use at most one extra HFP socket, with only the four tram event
   filters. Close it and remove cues below the threshold, when hidden,
   or on map teardown. Do not alter the regular map or overview streams.

## Acceptance

1. Run lint, format check, build, and the MQTT subscription tests. Check a
   single-filter request and multiple filters on one connection, including
   refusal handling. A short anonymous feed sample may verify subscriptions
   and event types; it is not evidence of rendered particles.
2. Try a busy stop at close zoom on the local map. Watch arrival, door and
   departure cues, and zoom out to check they clear. Wait for live events;
   note any cue not observed rather than claiming visual verification.
   No browser automation; iterate locally and merge only after approval.
