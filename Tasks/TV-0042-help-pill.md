---
id: TV-0042
status: REVIEW
owner: agent
gatekeeper: human
required_approvals: [code-review, human]
depends_on: []
allowed_paths:
  - "src/components/TramStatusPanel.tsx"
  - "src/index.css"
  - "Docs/ADR/0001-map-library.md"
  - "Tasks/TV-0042-help-pill.md"
  - "PLAN.md"
retry_limit: 2
---

# Add a Help disclosure for map marker shapes and colors

The user wants a reference legend, distinct from the existing live fleet
counts. The [map-controls decision](../Docs/ADR/0001-map-library.md)
owns the map's disclosure behavior.

## Requirements

1. Append Help after Metro on the same row. Initially neither panel is open.
   Count and Help each toggle their own panel and replace the other one.
   Keep both triggers fixed and keyboard accessible; preserve layer state.
2. Show one non-interactive example using actual marker styles and a short
   label for Valmet, Artic, X54, Metro and Not in service. Omit SpåraKoff
   and Unknown from Help only.
   No counts, explanatory prose, live vehicles or requests are needed.
3. Keep Metro and all other entries visible regardless of feed or filter;
   preserve count-panel contents, safe-area clearance and reduced motion.

## Acceptance

1. Run lint, format check and build, then remote code review.
2. Manually check the local map at phone width, opening, switching and
   closing both disclosures by tap and keyboard. Turn Metro off and open
   Help: the orange Metro example must still be there.
3. Verify shapes, colors, line labels and service dot by eye. A successful
   build is not visual evidence. No browser automation; merge on approval.
