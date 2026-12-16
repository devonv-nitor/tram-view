---
id: TV-0044
status: REVIEW
owner: agent
gatekeeper: human
required_approvals: [code-review, human]
depends_on: []
allowed_paths:
  - "PLAN.md"
  - "Tasks/TV-0044-map-layer-preferences.md"
  - "Docs/ADR/0001-map-library.md"
  - "src/App.tsx"
  - "src/lib/mapLayerPreferences.ts"
  - "tests/map-layer-preferences.test.mjs"
retry_limit: 2
---

# Remember map layer visibility preferences

Heatmap, Routes and Metro currently reset to on when the map opens.
The user wants the latest values remembered on a best-effort basis.
[ADR 0001](../Docs/ADR/0001-map-library.md) owns the map controls.

## Requirements

1. Save changes to the three visibility preferences in browser local
   storage; apply saved values on the first render when reopening the map.
2. Keep the existing on defaults for missing or invalid values. A storage
   read or write failure must not break the map or its controls.
3. Persist only layer visibility. Do not change layer or feed semantics,
   persist Count or Help, or add cross-tab synchronization.

## Acceptance

1. Run lint, format check, build, and the focused preferences tests. Cover
   storing mixed values, partial or malformed data, and storage failure.
2. Review the remote branch. In the local app, turn some layers off and
   reload: check that both the pills and visible layers match, and that
   toggling them still works. Use focused tests as evidence for storage
   failures unless verified manually. No browser automation; merge only
   after user approval.
