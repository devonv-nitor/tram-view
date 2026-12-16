---
id: TV-0047
status: REVIEW
owner: agent
gatekeeper: human
required_approvals: [code-review, human]
depends_on: []
allowed_paths:
  - "Docs/ADR/0001-map-library.md"
  - "PLAN.md"
  - "Tasks/TV-0047-tram-event-timing-trial.md"
  - "src/lib/hfp.ts"
  - "src/map/TramEventParticles.ts"
  - "tests/mqtt-subscriptions.test.mjs"
retry_limit: 2
---

# Try stop arrival and departure readiness cues locally

The user observed that the particles can show early on arrival and late
on departure. HSL defines `arr` and `dep` by crossing the stop radius,
`ars` as arrival at the stop, and `pde` as ready to depart. The existing
[transport decision](../Docs/ADR/0002-data-transport.md) still limits the
particle layer to four event filters on one extra connection.

## Requirements

1. Use `ars` for the stop sign and `pde` for the green light in the map
   particle layer only. Do not retain `arr` or `dep` as fallbacks or
   change the vehicle overview.
2. Keep the door events, particles, zoom gate, and connection lifecycle
   unchanged. Keep this trial local until the user decides on its timing.

## Acceptance

1. Run lint, format check, build, and the MQTT subscription tests.
   A short feed sample can verify reception, not rendered timing.
2. Compare the cues with a moving tram at a busy stop in the local app.
   Check arrival against the stopped marker and the green light against
   readiness to depart, not necessarily first movement. Don't claim a
   cue was observed if it did not appear during the trial.
