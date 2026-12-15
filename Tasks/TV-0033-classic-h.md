---
id: TV-0033
status: REVIEW
owner: agent
gatekeeper: human
required_approvals: [code-review, human]
depends_on: []
allowed_paths:
  - "index.html"
  - "icon-options/**"
  - "Tasks/TV-0033-classic-h.md"
  - "PLAN.md"
retry_limit: 2
---

# Use Classic H for the iPhone Home Screen

The user chose option 4 in the [comparison](../icon-options/index.html)
on 2026-12-15. The app currently declares no Apple touch icon.

## Requirements

1. Use the existing opaque 180 x 180 [Classic H](../icon-options/classic-h.png)
   as the Apple touch icon in [the app entry point](../index.html).
2. Preserve all six previews, six full-size originals and the comparison
   page in git. Publish only the chosen image with the app.
3. Respect the [Pages base](../vite.config.ts). Do not change the app title,
   launch mode, map or other browser icons.

## Acceptance

1. Run `npm run lint`, `npm run format:check` and `npm run build`.
2. Confirm the built touch icon URL resolves under `/tram-view/` to a
   byte-for-byte copy of Classic H. Confirm no gallery or alternatives ship.
3. After code review, the user opens the dev site in iPhone Safari, uses
   Share > Add to Home Screen and checks a fresh shortcut shows the green
   and yellow tram with H, trapezoidal pantograph and no overhead wire.
   Tap it to confirm Tram View opens.
4. No browser automation. If an iPhone cannot reach the dev site, report
   the device check as unverified; build inspection is not device evidence.
   Merge only on human approval.
