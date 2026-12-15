---
id: TV-0039
status: REVIEW
owner: agent
gatekeeper: human
required_approvals: [code-review]
depends_on: []
allowed_paths:
  - "src/index.css"
  - "Tasks/TV-0039-standalone-top-clearance.md"
  - "PLAN.md"
retry_limit: 2
---

# Keep app content below the installed iPhone app's top fade

The user confirmed the fade still covers both views after a fresh install
of TV-0038. They approved a taller opaque band rather than another metadata
change, and authorized deployment after code review.

## Requirements

1. Use the larger of 44 CSS pixels and the device's reported top inset,
   not their sum, for both the existing fixed surface and content clearance.
2. Keep the existing standalone touch WebKit gate, Safari tabs, desktop,
   bottom/side insets and all status-bar metadata unchanged.

## Acceptance

1. Run lint, format check and build; verify the built CSS contains the
   revised floor. Review the remote branch before merge.
2. After deployment, check the topmost map controls and the overview
   header from the Home Screen. Do not equate serving the CSS with
   verifying the appearance on iOS. No browser automation.
