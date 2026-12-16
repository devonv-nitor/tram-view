---
id: TV-0043
status: REVIEW
owner: agent
gatekeeper: human
required_approvals: [code-review, human]
depends_on: []
allowed_paths:
  - "PLAN.md"
  - "Tasks/TV-0043-out-of-order-positions.md"
  - "Docs/ADR/0002-data-transport.md"
  - "src/hooks/useTramPositions.ts"
  - "src/lib/hfp.ts"
  - "tests/hfp-positions.test.mjs"
retry_limit: 2
---

# Keep late position reports from moving markers backward

The user saw moving trams repeatedly snap back to an earlier position.
[ADR 0002](../Docs/ADR/0002-data-transport.md) records the live-feed
investigation: the map used arrival order even when report timestamps
went backward.

## Requirements

1. For both map position streams, reject an incoming report older than
   the cached report for the same vehicle, using the parsed HFP `tst`.
   Keep the entire cached report, including metadata, when rejecting.
2. Keep arrival order for equal timestamps and accept newer reports
   regardless of coordinates or heading. Keep the existing identity,
   snapshot cadence, expiry, and subscription behavior. Do not change
   the vehicle overview event stream or add movement smoothing.

## Acceptance

1. Run lint, format check, build, and the focused HFP position tests. Cover
   a late report, subsequent recovery including real reverse movement,
   equal timestamps, and independent vehicles.
2. Review the remote branch, then follow a moving tram at high zoom in the
   local app. Verify that updates continue without repeated jumps to
   positions it has already passed. If the feed isn't bouncing during the
   check, report the deterministic test as evidence of ordering, not as
   live reproduction. No browser automation. Merge only on approval.
