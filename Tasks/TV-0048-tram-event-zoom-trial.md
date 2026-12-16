---
id: TV-0048
status: REVIEW
owner: agent
gatekeeper: human
required_approvals: [code-review, human]
depends_on: []
allowed_paths:
  - "PLAN.md"
  - "Tasks/TV-0048-tram-event-zoom-trial.md"
  - "src/map/TramEventParticles.ts"
retry_limit: 2
---

# Try tram events one zoom level farther out

The current threshold of 17 feels too close on phones. Trial 16 locally.
[ADR 0001](../Docs/ADR/0001-map-library.md) owns the cue and badge behavior.

## Requirements

1. Use zoom 16 as the shared threshold for the badge, event subscription,
   and particles. Keep event types, animation, and cleanup unchanged.
2. Keep the trial local pending feedback.

## Acceptance

1. Run lint, format check and build.
2. At phone width, verify the badge appears at zoom 16 and disappears at
   zoom 15. Check for cues at zoom 16 when events occur; badge visibility
   alone is not evidence that a cue rendered.
