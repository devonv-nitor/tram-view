---
id: TV-0041
status: REVIEW
owner: agent
gatekeeper: human
required_approvals: [code-review, human]
depends_on: []
allowed_paths:
  - "src/index.css"
  - "Tasks/TV-0041-marker-shadows.md"
  - "PLAN.md"
retry_limit: 2
---

# Restore silhouette shadows on Valmet and X54 markers

The user noticed that the shaped markers look flat beside the original
markers and approved a soft drop shadow on their shape wrappers.

## Requirements

1. Follow each clipped silhouette, including its directional tip and rear
   corners. Do not shadow the line label or the out-of-service dot.
2. Leave geometry, colors, rotation, legend and other marker types unchanged.

## Acceptance

1. Run lint, format check and build; review the pushed change.
2. Compare the two shadows with an original marker on the local map.
   If a type is not live, disclose that visual verification is pending;
   no browser automation. Merge only on user approval.
