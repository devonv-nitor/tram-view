import { useState, type ReactNode } from "react";
import type { TramPosition } from "../lib/digitransit.ts";
import type { TramPositionsState } from "../hooks/useTramPositions";
import {
  isSparakoffBarTram,
  isVehicleOutOfService,
  SPARAKOFF_LEGEND_LABEL,
  SPARAKOFF_MARKER_LETTER,
  TRAM_CATEGORY_LEGEND,
  tramCategoryInfo,
  type TramCategory,
} from "../lib/fleet.ts";
import { metroVehicleClass } from "../lib/metro.ts";

/** Live per-type counts for the strip's legend chips (TV-0012), derived
 * from the current positions snapshot on every render - no state of their
 * own: the panel re-renders exactly when the snapshot changes (see
 * useTramPositions), so the counts are always in sync with the map markers.
 * Unknown vehicle numbers (including malformed ones) tally into UNKNOWN via
 * the fleet resolver. TV-0013: the SpåraKoff bar tram is excluded - it has
 * its own chip below and must not double-count into the A/MLNRV total it
 * would otherwise land in via the number ranges. TV-0027 review round:
 * out-of-service trams (routeShortName null - the same condition
 * TramMarkers.ts renders the TV-0011 red dot from, minus the SpåraKoff
 * exception which never shows the dot) are excluded here too: each has its
 * own chip below, so leaving them in would double-count them across chips.
 * TV-0029: metro positions are not tram categories - they are excluded
 * here; resolved metro with a known class is counted by the Metro chip
 * (countMetroPositions below), the rest of metro (unresolved route,
 * unknown class) tallies into Not-in-service with the tram red dots, so
 * the tram category counts stay tram-only and the chips keep partitioning
 * the snapshot. */
function countByCategory(
  positions: TramPosition[],
): Record<TramCategory, number> {
  const counts: Record<TramCategory, number> = { A: 0, B: 0, C: 0, UNKNOWN: 0 };
  for (const position of positions) {
    if (position.mode === "metro") continue;
    if (isSparakoffBarTram(position)) continue;
    if (position.routeShortName === null) continue;
    counts[tramCategoryInfo(position.vehicleNumber).category] += 1;
  }
  return counts;
}

/** TV-0029: the live count for the always-on Metro chip - resolved metro
 * vehicles only: mode "metro", a resolved route (routeShortName non-null)
 * and a known class (metroVehicleClass non-null, the requirement-8 rule
 * TramMarkers.ts renders the red dot from - an out-of-range or malformed
 * vehicle number is out of the known fleet). Everything that fails one of
 * those tallies into the Not-in-service chip below, which is the chip that
 * counts the red dots; a metro vehicle of unknown class renders exactly
 * that red dot, so counting it under Metro here would show a chip count
 * that includes a vehicle the map does not label. Any class counts while
 * resolved and known (the classes are not color-coded; a count chip per
 * class would be noise). */
function countMetroPositions(positions: TramPosition[]): number {
  let count = 0;
  for (const position of positions) {
    if (
      position.mode === "metro" &&
      position.routeShortName !== null &&
      metroVehicleClass(position.vehicleNumber) !== null
    ) {
      count += 1;
    }
  }
  return count;
}

/** TV-0027 review round: the live count for the Not-in-service chip -
 * exactly the vehicles TramMarkers.ts renders the red dot from, through the
 * one shared predicate (isVehicleOutOfService), so the count can never
 * drift from the map: route resolves to no displayed line (both modes; tram
 * TV-0011), minus the SpåraKoff exception (the bar tram never shows the
 * dot; it has its own chip - TV-0013), plus - TV-0029 - metro vehicles of
 * unknown class (requirement 8: out of the known fleet, so the dot). The
 * snapshot dedups per vehicle, so this and every chip count here is live
 * and non-double-counting. TV-0029: the partition is exact per the modes:
 * tram category chips (resolved trams by class) + Metro chip (resolved
 * metro with a known class) + Not-in-service (all unresolved vehicles of
 * both modes, plus unknown-class metro, minus SpåraKoff) + SpåraKoff (its
 * own identity) = the snapshot total. countByCategory excludes metro and
 * the unresolved; countMetroPositions excludes the unresolved and the
 * unknown-class; this counts everything the other two exclude, so no
 * vehicle tallies twice and none is dropped - the sum is the snapshot
 * length, always. */
function countOffline(positions: TramPosition[]): number {
  let count = 0;
  for (const position of positions) {
    if (isVehicleOutOfService(position)) count += 1;
  }
  return count;
}

/** TV-0029: the Metro chip's short label and its full title (the tooltip -
 * the marker orange with the class reminder, the same one-orange-for-all
 * decision the markers carry). */
const METRO_CHIP_SHORT = "Metro";
const METRO_CHIP_TITLE = "HSL metro trains (M100/M200/M300)";

/** TV-0032: the status line's per-fleet totals, split by `mode` and nothing
 * else (one pass): metros are the positions whose mode is "metro", trams are
 * every other position, so trams + metros is always the snapshot length. No
 * route-resolution, class or out-of-service predicate applies - a red-dot
 * tram stays a tram and a red-dot metro train stays a metro here, unlike the
 * chips below (which break the fleet down and call out the red dots). */
function countByMode(positions: TramPosition[]): {
  trams: number;
  metros: number;
} {
  let metros = 0;
  for (const position of positions) {
    if (position.mode === "metro") metros += 1;
  }
  return { trams: positions.length - metros, metros };
}

/** TV-0032: "1 tram" / "1 metro"; every other count (0 included) is plural. */
function countLabel(count: number, singular: string): string {
  return `${count} ${singular}${count === 1 ? "" : "s"}`;
}

/** TV-0012: the fleet resolver's model name (the chip's `title` tooltip -
 * the full label, not the chip's short label) plus the chip's short display
 * label per the user's decision (TV-0027). Only the chips use these; the
 * fleet module itself is unchanged. */
const CATEGORY_CHIP_LABELS: Record<
  TramCategory,
  { short: string; title: string }
> = {
  A: { short: "MLNRV", title: "MLNRV I/II (Valmet)" },
  B: { short: "Artic", title: "Škoda Transtech Artic" },
  C: { short: "X54", title: "Škoda Transtech Artic X54" },
  UNKNOWN: { short: "Unknown", title: "? Unknown type" },
};

/** TV-0011: the out-of-service chip's short label and its full text (the
 * old legend row's wording). TV-0027 review round: the chip carries its
 * live count - the out-of-service trams are excluded from the category
 * chips above (countByCategory), so this count is the only place a
 * red-dot tram tallies; nothing double-counts. */
const OFFLINE_CHIP_SHORT = "Not in service";
const OFFLINE_CHIP_TITLE = "Not in service (shunting/testing)";

const HELP_MARKERS = [
  ["a", "7", "Valmet (MLNRV)"],
  ["b", "4", "Artic"],
  ["c", "15", "X54"],
  ["sparakoff", SPARAKOFF_MARKER_LETTER, SPARAKOFF_LEGEND_LABEL],
  ["metro", "M1", METRO_CHIP_SHORT],
  ["unknown", "9", "Unknown"],
  ["b", null, OFFLINE_CHIP_SHORT],
] as const;

export function TramStatusPanel({
  trams,
  toggles,
}: {
  trams: TramPositionsState;
  toggles: ReactNode;
}) {
  const [panel, setPanel] = useState<"fleet" | "help" | null>(null);
  function togglePanel(next: "fleet" | "help") {
    setPanel((current) => (current === next ? null : next));
  }
  const live = trams.error === null && trams.status === "live";
  const fleetCounts = countByMode(trams.positions);
  const statusLabel =
    trams.error !== null
      ? "Tram data error"
      : live
        ? `Live tram status, ${countLabel(fleetCounts.trams, "tram")}, ${countLabel(fleetCounts.metros, "metro")}`
        : "Tram data status";
  return (
    <div className="map-controls" role="group" aria-label="Map controls">
      <button
        type="button"
        className="debug-panel-toggle"
        aria-expanded={panel === "fleet"}
        aria-controls="fleet-panel"
        aria-label={statusLabel}
        onClick={() => togglePanel("fleet")}
      >
        {live ? (
          <>
            <span className="status-dot" aria-hidden="true" />
            {fleetCounts.trams}
          </>
        ) : (
          <span className="debug-panel-toggle__chevron" aria-hidden="true" />
        )}
      </button>
      <section
        id="fleet-panel"
        aria-label="Fleet status"
        aria-live="polite"
        hidden={panel !== "fleet"}
        className={`debug-panel${trams.error !== null ? " debug-panel--error" : ""}`}
      >
        {panel === "fleet" &&
          (trams.error !== null ? (
            <>
              <h2 className="debug-panel__heading">Tram data error</h2>
              <p className="debug-panel__error-message">
                {trams.error.message}
              </p>
            </>
          ) : live ? (
            <LiveStatus trams={trams} fleetCounts={fleetCounts} />
          ) : (
            <p className="debug-panel__progress">
              {trams.status === "loading"
                ? "Loading tram line metadata..."
                : "Connecting to the tram position stream..."}
            </p>
          ))}
      </section>
      {toggles}
      <button
        type="button"
        className="debug-panel-toggle help-toggle"
        aria-expanded={panel === "help"}
        aria-controls="help-panel"
        onClick={() => togglePanel("help")}
      >
        Help
      </button>
      <section
        id="help-panel"
        className="debug-panel help-panel"
        aria-label="Map marker legend"
        hidden={panel !== "help"}
      >
        <ul className="help-legend">
          {HELP_MARKERS.map(([type, line, label]) => (
            <li key={label}>
              <span
                className={`tram-marker tram-marker--${type}${line === null ? " tram-marker--offline" : ""}`}
                aria-hidden="true"
              >
                <span className="tram-marker__rotor">
                  <span className="tram-marker__shape" />
                </span>
                <span className="tram-marker__label">{line}</span>
                <span className="tram-marker__dot" />
              </span>
              {label}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function LiveStatus({
  trams,
  fleetCounts,
}: {
  trams: TramPositionsState;
  fleetCounts: ReturnType<typeof countByMode>;
}) {
  // One live count per category for this render (TV-0012); computed once,
  // not per chip. TV-0013: the SpåraKoff bar tram is counted separately -
  // the snapshot dedups per vehicle, so this is 0 or 1, and the chip below
  // is rendered only while the car is present. TV-0027 review round:
  // out-of-service trams are excluded from the category counts and counted
  // in the Not-in-service chip instead, so the chips partition the snapshot
  // (see the sum note on the offline chip below).
  const counts = countByCategory(trams.positions);
  const offlineCount = countOffline(trams.positions);
  const metroCount = countMetroPositions(trams.positions);
  const sparakoffCount = trams.positions.reduce(
    (n, position) => (isSparakoffBarTram(position) ? n + 1 : n),
    0,
  );

  return (
    <>
      <div className="debug-panel__row">
        <p className="debug-panel__status">
          <span className="status-dot" aria-hidden="true" />
          Live &middot; {countLabel(fleetCounts.trams, "tram")} &middot;{" "}
          {countLabel(fleetCounts.metros, "metro")}
          {trams.updatedAt !== null && (
            <>
              {" "}
              &middot;{" "}
              <span className="debug-panel__time">
                updated{" "}
                {trams.updatedAt.toLocaleTimeString("en-GB", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </>
          )}
        </p>
      </div>
      <ul className="debug-panel__chips" aria-label="Tram marker color legend">
        {TRAM_CATEGORY_LEGEND.map((category) => {
          // TV-0014: the Unknown chip renders only while an unknown
          // vehicle number is in the current snapshot - never a zero-count
          // row, the same conditional pattern as the SpåraKoff chip below.
          // The known category chips always render, with their live count.
          if (category.category === "UNKNOWN" && counts.UNKNOWN === 0) {
            return null;
          }
          const chip = CATEGORY_CHIP_LABELS[category.category];
          return (
            <li
              key={category.category}
              className={`debug-panel__chip debug-panel__chip--${category.category.toLowerCase()}`}
              title={chip.title}
            >
              <span className="debug-panel__chip-swatch" aria-hidden="true" />
              {/* TV-0012: live count of trams of this type in the current
                  snapshot; the chip's short label carries no count and no
                  category letter (TV-0014). */}
              <span className="debug-panel__chip-count">
                {counts[category.category]}
              </span>
              <span className="debug-panel__chip-label">{chip.short}</span>
            </li>
          );
        })}
        {/* TV-0013: the SpåraKoff bar tram has its own chip while car #175
            is in the current snapshot, in the TV-0012 format; it disappears
            entirely with the car - never a zero-count row. It sits with the
            type chips, before the out-of-service state chip. */}
        {sparakoffCount > 0 && (
          <li
            className="debug-panel__chip debug-panel__chip--sparakoff"
            title={`${SPARAKOFF_LEGEND_LABEL} (bar tram)`}
          >
            <span className="debug-panel__chip-swatch" aria-hidden="true" />
            <span className="debug-panel__chip-count">{sparakoffCount}</span>
            <span className="debug-panel__chip-label">
              {SPARAKOFF_LEGEND_LABEL}
            </span>
          </li>
        )}
        {/* TV-0029: the always-on Metro chip, after the tram category
            chips (and the conditional SpåraKoff chip) and before
            Not-in-service: one chip for all metro classes (they are not
            color-coded, so one counted chip - no per-class noise). The
            count is resolved metro with a known class; unresolved metro
            routes and unknown-class metro tally into Not-in-service below
            (that chip counts every red dot on the map), so the chips still
            partition the snapshot. */}
        <li
          className="debug-panel__chip debug-panel__chip--metro"
          title={METRO_CHIP_TITLE}
        >
          <span className="debug-panel__chip-swatch" aria-hidden="true" />
          <span className="debug-panel__chip-count">{metroCount}</span>
          <span className="debug-panel__chip-label">{METRO_CHIP_SHORT}</span>
        </li>
        {/* TV-0011: out-of-service vehicles keep their body color and
            replace the line number with a red dot - not a vehicle type, so
            it sits after the category chips. TV-0027 review round: the
            chip carries its live count - countByCategory excludes the
            red-dot trams (routeShortName null, minus the SpåraKoff
            exception which never shows the dot), so the chips partition
            the snapshot: the sum of the category counts + the Metro count +
            this count + the SpåraKoff count (0 or 1) equals the status
            line's trams + metros (TV-0032: counted by mode, not by chip).
            TV-0029: the count spans both modes - every vehicle the marker
            layer renders the red dot for, through the one shared predicate
            (isVehicleOutOfService): unresolved routes of both modes, plus
            metro vehicles of unknown class. The mockup's count 3 is that
            live number, not a constant. */}
        <li
          className="debug-panel__chip debug-panel__chip--offline"
          title={OFFLINE_CHIP_TITLE}
        >
          <span className="debug-panel__chip-swatch" aria-hidden="true" />
          <span className="debug-panel__chip-count">{offlineCount}</span>
          <span className="debug-panel__chip-label">{OFFLINE_CHIP_SHORT}</span>
        </li>
      </ul>
    </>
  );
}
