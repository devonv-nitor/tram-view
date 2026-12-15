---
id: TV-0035
status: REVIEW
owner: agent
gatekeeper: agent
required_approvals: [code-review]
depends_on: []
allowed_paths:
  - "src/lib/format.ts"
  - "src/lib/journey.ts"
  - "src/components/vehicle/DeltaChart.tsx"
  - "tests/deviation.test.mjs"
  - "Docs/digitransit.md"
  - "PLAN.md"
  - "Tasks/TV-0035-deviation-format.md"
retry_limit: 2
---

# Format long schedule deviations in minutes and seconds

The user requested signed, readable `dl` labels in place of large seconds
counts, and authorized review and push without a manual approval step.

## Requirements

1. For rounded absolute deviations over 60 seconds, show whole minutes
   and two-digit seconds: `+5m 50s` for 350 ahead, `-10m 50s` for 650 behind.
   Preserve existing seconds-only labels through 60 inclusive, on-time and
   missing states, and ahead/behind meaning in prose.
2. Cover the map popup and overview, including chart labels, event details
   and ETA explanation. Do not change raw telemetry, chart coordinates,
   ETA countdowns or calculations.

## Acceptance

1. Exercise both examples, the signed minute boundary, padding, a whole
   minute above the boundary and unchanged zero/missing states with Node's
   built-in tests. Run lint, format check and build.
2. Review the pushed branch. Deterministic format checks suffice; do not
   claim live-feed verification. Merge and retire on PASS.
