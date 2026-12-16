---
id: TV-0040
status: REVIEW
owner: agent
gatekeeper: human
required_approvals: [human, code-review]
depends_on: []
allowed_paths:
  - "src/index.css"
  - "Docs/digitransit.md"
  - "Tasks/TV-0040-marker-shape-trial.md"
  - "PLAN.md"
retry_limit: 2
---

# Try distinct silhouettes for Valmet and X54 markers locally

The user wants a second cue besides color while preserving the map's
integrated heading and upright line labels.

## Requirements

1. Use a square Valmet body with a forward nose; omit the nose without a
   heading. Use an equilateral triangle for X54: the apex points in the direction
   of travel, or straight up with a horizontal base when heading is missing.
   Round the Valmet's two rear corners and bevel the X54's. Keep both
   leading tips sharp. Scale the drawn Valmet body to 90% and the X54
   body to 110% of the previous trial, without resizing their labels.
2. Use [HSL light rail turquoise](https://github.com/HSLdevcom/digitransit-ui/blob/f6707ab3fea223cc6501caf1b11db78484781fad/src/styles/themes/hsl/theme.scss#L12)
   for X54. Use white text on all map markers. Restore the original Valmet
   yellow and outline only its marker label in black for contrast. Preserve
   rotation center, offline dot and popup.
3. Use the same non-directional silhouettes for the two map legend swatches.

## Acceptance

1. Run lint, format check and build. Open the map for local visual review.
2. Compare the two types at multiple headings with the labels upright;
   use the fleet legend if a type isn't currently visible. Do not claim a
   live sighting based only on the legend. No browser automation.
3. User approved the local trial and requested deployment after code review.
