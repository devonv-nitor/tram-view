---
id: TV-0038
status: REVIEW
owner: agent
gatekeeper: human
required_approvals: [code-review]
depends_on: []
allowed_paths:
  - "index.html"
  - "src/index.css"
  - "Tasks/TV-0038-standalone-top-edge.md"
  - "PLAN.md"
retry_limit: 2
---

# Give WebKit a solid top edge in the Home Screen app

The user confirmed TV-0037 improved the bottom on iPhone, but blur still
extends below the clock on both routes in Home Screen mode on iOS 27.2.1.
This matches [WebKit 325807](https://bugs.webkit.org/show_bug.cgi?id=325807).

## Requirements

1. In standalone touch WebKit, provide a full-width fixed opaque black
   top edge at least 12 CSS pixels tall, even if the top inset is zero.
   Reserve the larger of that minimum and the inset, never their sum.
2. Leave the edge unfocusable and pointer-transparent. Keep Safari-tab
   layout, desktop layout, bottom/side insets and the touch icon unchanged.
   Use the default standalone status-bar style so WebKit can sample the edge.

## Acceptance

1. Run lint, format check and build. Review the pushed change; the user
   authorized deployment on PASS for testing from their Home Screen.
2. Device verification is post-deployment: cold-launch and compare both
   routes and the bottom bar on the iPhone. A successful build, desktop
   preview or other app's results cannot establish that the iOS blur is gone.
