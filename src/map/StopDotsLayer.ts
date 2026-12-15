/**
 * Imperative Leaflet layer for the stop dots (TV-0031; decision:
 * Docs/ADR/0001-map-library.md stop-dots amendment). One small, purely
 * visual dot at every tram and metro stop of the network the line overlay
 * draws: a white `circleMarker` with a ring in the line color of the stop's
 * mode (tram green, or metro orange for a stop served by metro routes only).
 * Radius per zoom is stated in src/map/constants.ts (`stopDotRadius`).
 *
 * Data: no request of its own. TramLineOverlay hands over the resolved
 * `loadTramNetworkGeometry` result (the overlay's one per-session request,
 * which also carries each pattern's stops). Stops are deduplicated by
 * `gtfsId` only - never by name, coordinates or distance - so the two
 * platforms of a stop pair across a street are two dots.
 *
 * Not interactive: every dot is `interactive: false` (no tooltip, popup,
 * hover, click or cursor change) and the pane is `pointer-events: none`, so
 * a click reaches whatever is beneath it exactly as on the overlay lines.
 * The pane's z-index (360) sits above the lines pane (350) and below the
 * marker pane (600).
 *
 * Zoom floor (`STOP_DOTS_MIN_ZOOM`, 15): the markers stay in the pane and the
 * pane's `visibility` is the switch, like the line overlay's toggle -
 * nothing is removed or rebuilt, so crossing the floor in either direction
 * (checked on `zoomend`, never on pan) costs one style write and cannot
 * flicker or leave strays. The pane is visible iff the layer is enabled
 * (Routes is on) AND the
 * zoom is at or above the floor. Metro independently filters metro-only paths within the pane.
 * Radii are re-applied on zoom end.
 *
 * Lifecycle: built once by `draw` when the geometry resolves (a call after
 * `dispose` draws nothing) and torn down by `dispose` with the map; the ~1 Hz
 * marker refresh never touches it.
 */
import L from "leaflet";
import type { TramRouteGeometry } from "../lib/digitransit.ts";
import {
  METRO_LINE_COLOR,
  STOP_DOT_FILL_COLOR,
  STOP_DOT_RING_WEIGHT,
  STOP_DOTS_MIN_ZOOM,
  STOP_DOTS_PANE,
  STOP_DOTS_PANE_Z_INDEX,
  TRAM_LINE_COLOR,
  stopDotRadius,
} from "./constants";

interface StopDot {
  lat: number;
  lon: number;
  metro: boolean;
}

/** One entry per distinct `gtfsId` across every pattern of every route. A
 * stop is a metro stop iff it appears only on SUBWAY routes; a stop served by
 * any tram route (or by both modes) is a tram stop. Stops whose position is
 * not a number are ignored (the loader already drops them; kept here so the
 * layer is safe on its own). */
function uniqueStops(routes: TramRouteGeometry[]): StopDot[] {
  const byId = new Map<string, StopDot>();
  for (const route of routes) {
    const metroRoute = route.mode === "SUBWAY";
    for (const pattern of route.patterns) {
      for (const stop of pattern.stops) {
        if (typeof stop.lat !== "number" || typeof stop.lon !== "number") {
          continue;
        }
        const known = byId.get(stop.gtfsId);
        if (known === undefined) {
          byId.set(stop.gtfsId, {
            lat: stop.lat,
            lon: stop.lon,
            metro: metroRoute,
          });
        } else if (!metroRoute) {
          known.metro = false;
        }
      }
    }
  }
  return [...byId.values()];
}

export class StopDotsLayer {
  private readonly dots: L.CircleMarker[] = [];
  private enabled = true;
  private disposed = false;

  constructor(private readonly map: L.Map) {
    const pane = this.map.createPane(STOP_DOTS_PANE);
    pane.style.zIndex = String(STOP_DOTS_PANE_Z_INDEX);
    pane.style.pointerEvents = "none";
    this.applyVisibility();
    this.map.on("zoomend", this.onZoomEnd, this);
  }

  /** Draws one dot per distinct stop at the current zoom's radius. Called
   * once, when the geometry resolves. */
  draw(routes: TramRouteGeometry[]): void {
    if (this.disposed) return;
    const radius = stopDotRadius(this.map.getZoom());
    for (const stop of uniqueStops(routes)) {
      this.dots.push(
        L.circleMarker([stop.lat, stop.lon], {
          pane: STOP_DOTS_PANE,
          className: stop.metro ? "metro-geometry" : "",
          interactive: false,
          radius,
          fill: true,
          fillColor: STOP_DOT_FILL_COLOR,
          fillOpacity: 1,
          color: stop.metro ? METRO_LINE_COLOR : TRAM_LINE_COLOR,
          weight: STOP_DOT_RING_WEIGHT,
          opacity: 1,
        }).addTo(this.map),
      );
    }
  }

  setVisibility(enabled: boolean, metroOn: boolean): void {
    this.enabled = enabled;
    this.map.getPane(STOP_DOTS_PANE)?.classList.toggle("hide-metro", !metroOn);
    this.applyVisibility();
  }

  private applyVisibility(): void {
    const pane = this.map.getPane(STOP_DOTS_PANE);
    if (pane) {
      const visible = this.enabled && this.map.getZoom() >= STOP_DOTS_MIN_ZOOM;
      pane.style.visibility = visible ? "" : "hidden";
    }
  }

  private onZoomEnd(): void {
    this.applyVisibility();
    const radius = stopDotRadius(this.map.getZoom());
    for (const dot of this.dots) {
      dot.setRadius(radius);
    }
  }

  dispose(): void {
    this.disposed = true;
    this.map.off("zoomend", this.onZoomEnd, this);
    for (const dot of this.dots) {
      dot.remove();
    }
    this.dots.length = 0;
    this.map.getPane(STOP_DOTS_PANE)?.remove();
  }
}
