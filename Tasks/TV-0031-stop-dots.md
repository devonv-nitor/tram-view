---
id: TV-0031
status: IN_PROGRESS
owner: agent
gatekeeper: human
required_approvals: []
depends_on: []
allowed_paths:
  - "src/**"
  - "Docs/**"
  - "Tasks/**"
  - "PLAN.md"
retry_limit: 2
---

# Draw a small, non-interactive dot at every tram and metro stop

The user asked (2026-12-01) for a small dot on the map at each stop location:
just a dot, not interactive at all, one dot per stop - two stops across the
street from each other must both be visible. Design settled with the user the
same day:

- **Scope:** tram and metro stops (the stops of every route the overlay
  already draws).
- **Zoom:** dots show from zoom 15 up and are not drawn below it.
- **Toggle:** the dots ride the existing `TO` button; no new UI.

Measured NOW (live Routing API, 2026-12-01, `routes(transportModes: [TRAM,
SUBWAY])`): 34 routes; **425 unique stops by `gtfsId`** (365 tram, 60 metro;
7 of the metro-route stops carry `vehicleMode: BUS`, they are still stops of an
in-scope pattern and are drawn); no two stops share coordinates. Paired
platforms are real separate stops with separate ids (`HSL:1020601` /
`HSL:1020602` Rautatientori, 1.0 m apart on the metro; tram pairs across a
street are typically 15-30 m apart; nearest-neighbour spacing of tram stops:
min 6.5 m, p10 14 m, median 25 m). At z15 (2.4 m/px) all but ~38 tram stops are
more than a 6 px dot apart; at z16 all but 2 are. The existing geometry query
(`TRAM_NETWORK_GEOMETRY_QUERY`, `src/lib/digitransit.ts`) is 955 KB; adding
`stops { gtfsId lat lon }` to each pattern makes it 1 083 KB (+13%), HTTP 200.

## Requirements

1. **Data: no second request.** Add `stops { gtfsId lat lon }` to each pattern
   in the existing `TRAM_NETWORK_GEOMETRY_QUERY` and expose the stops through
   the existing session-cached `loadTramNetworkGeometry` result, so the
   one-request-per-session rule (ADR-0001 overlay amendment) holds unchanged.
   Keep the loader's failure behavior (reject, clear the cache, never throw
   synchronously).
2. **One dot per stop, identified by `gtfsId` only.** Deduplicate the stops
   across patterns and routes by `gtfsId` - never by name, rounded
   coordinates, or distance. Two stops with the same name 1-30 m apart (the
   opposite-direction platforms) are two dots. Ignore a stop whose `lat`/`lon`
   is not a number.
3. **Dots, nothing else.** Each dot is a Leaflet `circleMarker` with
   `interactive: false`: no tooltip, no popup, no hover or click behavior, no
   label, no cursor change. The pane is `pointer-events: none`, so a click on a
   dot reaches whatever is beneath it exactly as a click on the overlay lines
   does today.
4. **Look.** White fill, 1.5 px ring, ring color the line color of the stop's
   mode (`TRAM_LINE_COLOR` for tram stops, `METRO_LINE_COLOR` for metro
   stops - from `src/map/constants.ts`), so a dot reads against both the light
   basemap and the green/orange lines. A stop served by metro routes only is a
   metro dot; every other stop is a tram dot (a stop on both modes is a tram
   dot). Radius by zoom, stated in `src/map/constants.ts` next to the line
   widths: z15 3 px, z16 3.5, z17 4, z18 4.5, z19 5. These values are the
   starting point; the user judges them on the dev server and a change of
   values is a one-line follow-up, not a redesign.
5. **Zoom floor.** No dot is visible below zoom 15 (the pane is hidden or the
   markers are removed on zoom end; the choice is the worker's, documented in
   the layer's header comment). At zoom 15 and above every stop is visible.
   Crossing the floor in either direction updates on zoom end with no flicker
   on pan.
6. **Stacking.** Own Leaflet pane above the overlay lines pane (350) and below
   the marker pane (600): z-index 360. Tram and metro
   markers, their popups, the status strip and the toggles stay on top and
   clickable.
7. **Toggle.** The `TO` button shows and hides the dots together with the
   lines (`TramLineOverlay.setEnabled` already owns this; extend it so one
   switch covers both panes, hiding in place, nothing removed or rebuilt). The
   button's accessible name and the `TO` label do not change (the mnemonic
   stays: the dots are part of the network overlay). Default on, per-session,
   as today.
8. **Lifecycle.** Built once when the geometry resolves, torn down in
   `dispose` with the map; a late resolve after dispose draws nothing. The
   ~1 Hz marker refresh never touches the dots. No key means no overlay
   request and so no dots, with nothing thrown (unchanged behavior).
9. **Must not change:** the line overlay's drawing, widths and draw order; the
   marker layer, heatmap, user-location layer and popups; the vehicle overview
   page and its data client; the request count (still one geometry request per
   session); the `TO`/`HM` button markup.
10. **Documentation, with the behavior change.** Add a short "Amendment: stop
    dots" section to `Docs/ADR/0001-map-library.md` recording the three user
    decisions above and the dedup-by-`gtfsId` rule; update the overlay row of
    the data table in `Docs/digitransit.md` (the query now also carries each
    pattern's stops, payload size above) and the map-view sentence that lists
    the overlay's contents. Code owns the field list: link to the owning files
    rather than restating the query.

## Acceptance

1. `npm run lint`, `npm run format:check` and `npm run build` are green. No new
   test is required by this task.
2. The worker does not start a browser or write driver scripts. Honest-evidence
   rule: the worker's REVIEW handoff states which of the checks below were
   confirmed by code reading only; it never claims a visual check it did not
   make.
3. The user verifies on the dev server (about a minute):
   - at the default zoom (13) and at 14 there are no stop dots;
   - zoom in to 15 and above: a small white dot with a green ring sits on
     every tram stop along the green lines, and a white dot with an orange ring
     on the metro stations;
   - at a street with a stop on each side (e.g. around Rautatientori or along
     the Mannerheimintie line) both stops show as two dots from z15-z16 up;
   - clicking or hovering a dot does nothing (no popup, no tooltip, no cursor
     change); clicking a tram marker that overlaps a dot still opens its popup;
   - the `TO` button hides lines and dots together and brings both back;
   - zooming across 15 in and out shows and hides the dots without leaving
     strays, and panning at z15+ does not flicker them;
   - dot size feels right (the user may ask for different radii: that is a
     one-line change to the radius table, not a rework).
4. A reviewer reads the diff against requirements 1-10 and the allowed paths,
   without running the app (AGENTS.md flow).

## Notes

- The dots deliberately reuse the overlay's session-cached request instead of
  adding a stops query, so a failed or keyless load degrades both lines and
  dots to nothing together; that is the intended coupling.
- Zoom 15 is the floor because at the default zoom most across-the-street pairs
  would overlap into one blob (298 of 365 tram stops have a neighbour inside a
  6 px dot at z13, 222 at z14). The few pairs under ~15 m apart separate fully
  only at z16; metro platform pairs 1-2 m apart (same station, two
  directions) read as one dot at every zoom - the honest limit of the data, not
  a defect to fix in this task.
- `Tasks/TV-0027-*.md` and `Tasks/TV-0027-handoff-STOP-DECISION.md` are stale
  leftovers outside this task's scope; do not touch them.
