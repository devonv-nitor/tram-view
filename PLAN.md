# Tram view plan

Status: `TV-0020 (the overview's stop sequence resolved from the vehicle's live trip) and TV-0021 (the overview's always-0 occupancy field removed) are DONE, merged together at d0a747a and re-verified on the deployed site; TV-0018 (HSL basemap tiles) is DONE, merged and re-verified on the deployed site; TV-0022 (a tram's line resolved from the Routing API's live trip when its HFP route id is not a GTFS route id; user decision 2026-09-25: option A) is DONE, merged at 3e7f94f and re-verified on the deployed site; TV-0023 (the marker click popup replaced by the compact HUD dashboard the user chose, mockup 1) is DONE, merged at 8602955 and re-verified on the deployed site; TV-0025 (the popup's Heading cell replaced by an ETA to the next stop, in seconds, from the Routing API's live-trip timetable corrected by the reported deviation) is DONE, merged at 9d0a3f1 and re-verified on the deployed site; TV-0026 (the popup's ETA anchored to the day the tram is running, and the muted dash for a materially passed estimate - the user's 2026-09-28 report of trams stuck at `0 s`) is DONE, merged at 640470d and re-verified on the deployed site; TV-0019 (tram line overlay: user decision 2026-09-28 - draw it, from the Routing API, every pattern; ADR-0001 overlay amendment; 2026-10-12 scope expansion: the overlay and heatmap gained the `TO`/`HM` visibility toggles, which supersede both layers' always-on rules) is DONE, merged at 6123af1 after the user verified the overlay and toggles on the dev server (two anchoring rework rounds) and approved the merge; TV-0029 (metro support: M1/M2 from the same MQTT feed, the live-verified scope in Tasks/TV-0029-metro-support.md; orange #F15F22 markers/lines per the user; the overview serving metro per the user's 2026-10-13 scope) is DONE, merged at 70e5838 after the user verified metro on the dev server (three review-fix rounds) and approved the merge; TV-0024 (retire the dead TV-0016 debug route plumbing; the index retention survives renamed to tramLineIndex for the TV-0022 live-trip fallback) is DONE, merged at d1abb87 after the user verified the unchanged rendering on the dev server and approved the merge; TV-0030 (the user's position on the map: center once on the first usable fix, a pulsing blue dot with the accuracy ring, click-to-recenter; browser Geolocation only, no new request) is DONE, merged at 005776b after the user verified the behavior on the dev server and approved the merge; TV-0031 (a non-interactive dot at every tram and metro stop: z15+, one per stop id, rides the `TO` toggle) is DONE, merged at 101a2f1 after the user verified it on the dev server and approved the merge; TV-0032 (the status strip's live count split into trams and metros) is DONE, merged at a86168f after the user verified it on the dev server and approved the merge; TV-0002..TV-0017 are merged, delta-reviewed and retired (MVP accepted; ADR-0003 key policy live; ADR-0004 vehicle overview page live; ADR-0001/ADR-0003 basemap amendments implemented by TV-0018). TV-0033 (Classic H) is DONE. TV-0034 is DONE. The task backlog is empty.`

The application is a live view of all of the trams currently active in the HSL network,
providing an at-a-glance view of the state of the tram system.

## Open work

No open tasks. New work is defined from [Tasks/_template.md](Tasks/_template.md).

## Completed work

All work through TV-0048 is merged and retired; the retired
tasks are listed below. New work is defined from
[_template.md](Tasks/_template.md) and listed under
[Open work](#open-work).

| Task                                           | Deliverable                                                       |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| ~~TV-0048~~ | DONE — Enable tram event particles and badge at zoom 16. |
| ~~TV-0047~~ | DONE — Use actual stop arrival and readiness to depart for tram event cues. |
| ~~TV-0046~~ | DONE — Tram events zoom badge and Help hint. |
| ~~TV-0045~~ | DONE — Close-zoom tram event particles, approved locally and deployed for phone testing. |
| ~~TV-0044~~ | DONE — Remember Heatmap, Routes and Metro visibility in the same browser. |
| ~~TV-0043~~ | DONE — Ignore out-of-order vehicle positions to prevent marker snapback. |
| ~~TV-0042~~ | DONE — Help pill with a five-entry map marker legend. |
| ~~TV-0041~~ | DONE — Silhouette shadows for Valmet and X54 markers. Merged at af1dd22 after local approval. |
| ~~TV-0040~~ | DONE — Distinctive Valmet and X54 marker shapes with matching legend swatches. Merged at d235d8d after local approval and code review. |
| ~~TV-0039~~ | DONE — Increased the Home Screen app's minimum top clearance to 44 px after the 12 px trial still blurred content on iPhone. Merged at 1839d64 for device testing. |
| ~~TV-0038~~ | DONE — Fixed opaque top edge for the Home Screen app. Merged at 0cbebd8 for post-deployment iPhone testing; visual result unverified. |
| ~~TV-0037~~ | DONE — iPhone safe-area layout and opaque standalone status bar requested. Merged at d0977e3 on user approval; appearance on a physical iPhone remains unverified. |
| ~~TV-0036~~ | DONE — Zoom-sensitive heatmap radius, tuned on the local preview. Merged at cf93840 after user approval. |
| ~~TV-0035~~ | DONE — Schedule deviations over one minute use minutes and padded seconds. Merged at b7a472e after code review. |
| ~~TV-0034~~ | DONE — Horizontal map controls, an attached fleet panel and a Metro visibility toggle. Merged at 586a2a8 after local user approval. |
| ~~TV-0033~~                                    | DONE — [Classic H](icon-options/classic-h.png) for the iPhone Home Screen; [all six designs](icon-options/index.html) retained. Merged at 37d10fb with user approval; iPhone verification deferred until after deployment. |
| ~~TV-0032~~                                    | DONE — The status strip's top line splits its live count into `N trams · M metros` (counted by vehicle mode, red-dot vehicles stay in their mode's count; singular for 1); the collapsed pill shows the tram count with both counts in its accessible name. Merged at a86168f after the user's dev-server approval |
| ~~TV-0031~~                                    | DONE — A small non-interactive dot at every tram and metro stop (one dot per stop `gtfsId`, so opposite-side stops both show; white fill with a tram-green or metro-orange ring; from zoom 15 up; riding the `TO` toggle; stops ride the overlay's one geometry request, +13% payload; ADR-0001 stop-dots amendment). Merged at 101a2f1 after the user's dev-server approval |
| ~~[TV-0029](Tasks/TV-0029-metro-support.md)~~  | DONE — Metro trains on the map and the overview (orange markers/lines, the Metro chip, mode-aware overview; merged at 70e5838 after the user's dev-server approval) |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| ~~[TV-0019](Docs/ADR/0001-map-library.md)~~    | DONE — Tram line overlay (every pattern, one session-cached Routing API request; pane z 350) + the `HM`/`TO` layer toggles (2026-10-12 scope expansion); merged at 6123af1 after the user's dev-server approval |
| ~~[TV-0003](Docs/ADR/0001-map-library.md)~~    | DONE — Helsinki map view (Leaflet + OSM raster)                   |
| ~~[TV-0004](Docs/ADR/0002-data-transport.md)~~ | DONE — Digitransit HFP client + local API key handling            |
| ~~TV-0005~~                                    | DONE — Live tram markers (circles with line numbers)              |
| ~~TV-0006~~                                    | DONE — GitHub Pages deployment, live (public key per ADR-0003)    |
| ~~TV-0011~~                                    | DONE — Out-of-service (shunting/testing) trams as red-dot markers |
| ~~[TV-0010](Docs/ADR/0001-map-library.md)~~    | DONE — UI tweaks: brand category colors, stable panel width       |
| ~~TV-0008~~                                    | DONE — Direction indication on tram icons                         |
| ~~[TV-0009](Docs/ADR/0002-data-transport.md)~~ | DONE — Tram type (rolling stock category) on icons                |
| ~~TV-0007~~                                    | DONE — MVP acceptance verified (local + deployed, no key in repo; merged at bd9a0ab) |
| ~~TV-0012~~                                    | DONE — Per-type live counts in the status panel legend            |
| ~~TV-0013~~                                    | DONE — SpåraKoff bar tram (car #175): special marker + panel entry |
| ~~TV-0014~~                                    | DONE — UI cleanup: hide empty Unknown row, no letters in tooltips |
| ~~TV-0015~~                                    | DONE — Collapsible status panel: semi-transparent circle when collapsed |
| ~~TV-0016~~                                    | DONE — Marker click popup: red-dot decision debug readout         |
| ~~TV-0017~~                                    | DONE — Per-tram overview page over a vehicle-scoped HFP subscription |
| ~~[TV-0018](Docs/ADR/0001-map-library.md)~~    | DONE — HSL basemap tiles (`hsl-map`, keyed Map API) replacing OSM standard, with the ADR-0001/ADR-0003 amendments; merged at 048731c, deployed site re-verified (no key-free tile fallback) |
| ~~[TV-0020](Docs/ADR/0002-data-transport.md)~~ | DONE — Vehicle overview's stop sequence resolved from the vehicle's own live trip (was the arbitrary first `directionId` match, which broke line 5); merged at d0a747a, deployed site re-verified on line 5 |
| ~~TV-0021~~                                    | DONE — Always-0 `occu` field removed from the parser and the vehicle overview (telemetry tile + reported-fields row) |
| ~~[TV-0022](Docs/ADR/0002-data-transport.md)~~ | DONE — A tram's line resolved from the Routing API's own live-trip match when its HFP route id is not a GTFS route id (a red dot now means: not a GTFS route id *and* no live trip); merged at 3e7f94f, deployed site re-verified (14 of 14 matched vehicles green, the one red had no trip) |
| ~~TV-0023~~                                    | DONE — Marker click popup replaced by the compact HUD dashboard the user chose ([mockup 1](Tasks/mockups/mockup-01-hud-dashboard.html)): line badge, vehicle/GTFS keys, headsign, speed, heading, doors, deviation, resolved next stop; merged at 8602955, deployed site re-verified. The TV-0016 debug route-resolution plumbing it orphaned is [TV-0024](Tasks/TV-0024-retire-debug-route-plumbing.md) |
| ~~TV-0025~~                                    | DONE — The popup's Heading cell replaced by an ETA to the next stop in whole seconds (`35 s`, clamped at `0 s`), the Routing API's live-trip timetable for that stop minus the reported schedule deviation; the timetable rides the popup's existing per-route request, so no second query and no second stream; the HFP topic's next-stop id lifted next-stop coverage from 48.9% to 100%. Merged at 9d0a3f1, deployed site re-verified. Round 1 caught a `Files changed` claim for `Docs/digitransit.md` that was not actually written; fixed before PASS |
| ~~TV-0026~~                                    | DONE — Popup ETA correctness (user report 2026-09-28: some trams stuck at `0 s`, e.g. line 5 #650). The tram reported correctly: the Routing API matched line-5 vehicles to trips dated three days earlier while their stop times lined up with the wall clock, and the ETA anchored that timetable to the trip id's day, so the clamp at 0 printed the error as a confident zero. The stop-time seconds now resolve against the trip-id day and today, the candidate with the nearest corrected arrival winning; `0` prints only when the answer is genuinely 0 (within the 90 s dwell tolerance) and a materially passed estimate shows the muted dash. Merged at 640470d, deployed site re-verified |

Dependency flow: TV-0002…TV-0037 — **all merged; verified through TV-0032; the MVP is
shipped, the post-MVP polish wave (TV-0012..TV-0016) is complete, the
per-vehicle overview (TV-0017, [ADR-0004](Docs/ADR/0004-vehicle-overview-page.md))
is live, the basemap is HSL's own style (TV-0018), the overview's stop
sequence comes from the vehicle's live trip with the always-0 occupancy field
gone (TV-0020, TV-0021), the status strip is the bottom-left strip with the
HM/TO layer toggles (TV-0027, TV-0019), the punctuality heatmap and the metro
fleet are live (TV-0028, TV-0029), and the dead TV-0016 debug plumbing is
retired (TV-0024).** The deployed site is
live at <https://devonv-nitor.github.io/tram-view/> (public key policy per
ADR-0003).
