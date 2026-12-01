---
id: TV-0032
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

# Split the status strip's live count into trams and metros

The user's report (2026-12-01): since metro support (TV-0029) the status
strip's top line reads `Live · N trams · updated HH:MM` but N is every vehicle
in the snapshot, trams and metro trains together, which is confusing. The
user wants the top line to read `Live · XXX trams · XX metros · updated ...`.

Measured NOW (code, `src/components/TramStatusPanel.tsx`): the expanded top
line prints `trams.positions.length` (all vehicles of both modes) next to the
word "trams"; the collapsed pill prints the same total as its number and
`Show the live tram status strip, ${liveCount} trams` as its accessible name.
`TramPosition.mode` (`"tram" | "metro"`, `src/lib/digitransit.ts`) is set per
vehicle from the feed it arrived on, so it is the one signal to split by. The
chips row below (per-category tram counts, the always-on `Metro` chip,
`Not in service`, the conditional `SpåraKoff` chip) is a different thing and
is not part of this task.

## Requirements

1. **Count by `mode`, nothing else.** The tram count is the number of
   positions whose `mode` is not `"metro"`; the metro count is the number
   whose `mode` is `"metro"`; together they equal `trams.positions.length`.
   Do not split by route resolution, vehicle class or the out-of-service
   predicate: a red-dot tram stays in the tram count and a red-dot metro train
   (unresolved route or unknown class) stays in the metro count - the top line
   counts every vehicle of that mode on the map, exactly as it counts
   out-of-service trams today. Compute both in one pass beside the other
   `count*` helpers in the panel.
2. **Top line.** While live it reads, in this order and with the existing
   `&middot;` separators and styling: `Live · {trams} trams · {metros} metros ·
   updated HH:MM` (the `updated` part is unchanged and still shown only when
   `updatedAt` is not null). The metro count always renders, including `0`
   (the Metro chip is always on, and a missing number would hide that the
   metro feed has nothing).
3. **Singular.** A count of exactly 1 uses the singular word: `1 tram`,
   `1 metro`. Zero and every other number use the plural (`0 metros`,
   `2 trams`). Apply the same rule to the pill's accessible name below.
4. **Collapsed pill (user decision 2026-12-01: tram count only).** The pill's
   visible number is the tram count, so it matches the first number on the
   expanded line. Its accessible name states both: `Show the live tram status
   strip, {trams} trams, {metros} metros` (with the singular rule). The
   loading, connecting and error pill states are unchanged.
5. **Wrapping.** The longer line must still fit the strip: check the
   `.debug-panel__status` rules in `src/index.css`; if the line can overflow
   or break the collapse button's right-edge pin at the narrow widths the
   strip supports (the strip wraps its chips on phones), fix it with the
   smallest CSS change (allowing the status text to wrap is acceptable; a
   redesign of the strip is not).
6. **Must not change:** the chips row and every chip's count and rule
   (`countByCategory`, `countMetroPositions`, `countOffline`, SpåraKoff), the
   chips-partition-the-snapshot property, the markers, the toggles, the
   loading/connecting/error text, and `useTramPositions` (no new state, no
   new request).
7. **Docs.** Update the comments in `src/components/TramStatusPanel.tsx` that
   quote the old line (`Live · N trams · updated HH:MM`, the pill count
   description) and any sentence in `Docs/digitransit.md` or `Docs/**` that
   describes the top line's wording or the pill's number. Code owns the
   behavior; do not add a new prose section.

## Acceptance

1. `npm run lint`, `npm run format:check` and `npm run build` are green. No new
   test is required by this task.
2. The worker does not start a browser or write driver scripts and does not
   claim a visual check it did not make; the REVIEW handoff states which
   behavior was confirmed by code reading only.
3. The user verifies on the dev server (under a minute):
   - the top line reads `Live · <trams> trams · <metros> metros · updated
     HH:MM`, and trams + metros equals what the pre-change line showed (the
     tram number is lower than before by exactly the metro count);
   - the metro number matches the `Metro` chip plus any metro vehicles inside
     `Not in service` (usually the same as the chip); the tram number is not
     the sum of the tram category chips alone, because it also includes
     out-of-service trams, as before;
   - collapsing the strip shows the tram count on the pill; expanding restores
     the line;
   - the line still looks right on a narrow window.
4. A reviewer reads the diff against requirements 1-7 and the allowed paths,
   without running the app (AGENTS.md flow).

## Notes

- Why count by `mode` and not by "what the chips show": the top line is the
  at-a-glance total for each fleet; the chips below break the trams down and
  call out the red dots, so the two answer different questions (the same
  reading the line had before metro existed).
- `Tasks/TV-0027-*.md` and `Tasks/TV-0027-handoff-STOP-DECISION.md` are stale
  leftovers outside this task's scope; do not touch them.
