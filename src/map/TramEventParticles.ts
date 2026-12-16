import L from "leaflet";
import {
  subscribeTramStopEvents,
  vehicleKey,
  type HfpVehicleEvent,
  type TramStreamHandle,
} from "../lib/hfp.ts";

const MIN_ZOOM = 17;
const MAX_EVENT_AGE_MS = 5_000;
const PARTICLE_LIFETIME_MS = 1_600;
const MAX_PARTICLES = 12;

const door = (panels: string) =>
  `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor"
    stroke-width="1.5" stroke-linejoin="round">
    <path d="M3 17V3h14v14M2 17h16"/>${panels}</svg>`;

const cues = new Map([
  ["arr", '<span class="tram-event-cue">🛑</span>'],
  [
    "doo",
    `<span class="tram-event-cue tram-event-cue--open">${door(
      '<path d="m3 4 3 2v10l-3 1m14-13-3 2v10l3 1"/>',
    )}</span>`,
  ],
  [
    "doc",
    `<span class="tram-event-cue">${door(
      '<path d="M10 3v14M6 6h1m6 0h1"/>',
    )}</span>`,
  ],
  ["dep", '<span class="tram-event-cue">🟢</span>'],
]);

export class TramEventParticles {
  private stream: TramStreamHandle | null = null;
  private startedAt = 0;
  private readonly seen = new Map<string, number>();
  private readonly particles = new Map<L.Marker, number>();
  private readonly badge = document.createElement("span");

  constructor(
    private readonly map: L.Map,
    private readonly findLocation: (key: string) => L.LatLng | undefined,
  ) {
    this.badge.className = "tram-events-badge";
    const sparkle = document.createElement("span");
    sparkle.setAttribute("aria-hidden", "true");
    sparkle.textContent = "✦";
    this.badge.append(sparkle, " Tram events");
    map.zoomControl.getContainer()?.after(this.badge);
    map.on("zoomend", this.sync);
    document.addEventListener("visibilitychange", this.sync);
    this.sync();
  }

  dispose(): void {
    this.map.off("zoomend", this.sync);
    document.removeEventListener("visibilitychange", this.sync);
    this.badge.remove();
    this.stop();
  }

  private readonly sync = (): void => {
    const closeZoom = this.map.getZoom() >= MIN_ZOOM;
    this.badge.hidden = !closeZoom;
    if (document.hidden || !closeZoom) {
      this.stop();
    } else if (this.stream === null) {
      this.startedAt = Date.now();
      this.stream = subscribeTramStopEvents((event) => this.onEvent(event));
    }
  };

  private stop(): void {
    this.stream?.close();
    this.stream = null;
    for (const [marker, timer] of this.particles) {
      window.clearTimeout(timer);
      marker.remove();
    }
    this.particles.clear();
    this.seen.clear();
  }

  private onEvent(event: HfpVehicleEvent): void {
    const now = Date.now();
    const cutoff = Math.max(this.startedAt, now - MAX_EVENT_AGE_MS);
    if (
      this.stream === null ||
      document.hidden ||
      this.map.getZoom() < MIN_ZOOM ||
      event.receivedAt < cutoff ||
      event.receivedAt > now + MAX_EVENT_AGE_MS
    ) {
      return;
    }

    const html = cues.get(event.event);
    if (html === undefined) return;
    const key = vehicleKey(event);
    const location = this.findLocation(key);
    if (location === undefined || !this.map.getBounds().contains(location))
      return;

    // Broker fan-out can repeat one event under different topic tails.
    for (const [identity, time] of this.seen) {
      if (time < cutoff) this.seen.delete(identity);
    }
    const identity = `${key}|${event.event}|${event.receivedAt}`;
    if (this.seen.has(identity)) return;
    this.seen.set(identity, event.receivedAt);
    if (this.particles.size >= MAX_PARTICLES) return;

    const marker = L.marker(location, {
      pane: "shadowPane",
      interactive: false,
      keyboard: false,
      icon: L.divIcon({
        className: "tram-event-particle",
        html,
        iconSize: [24, 24],
      }),
    }).addTo(this.map);
    marker.getElement()?.setAttribute("aria-hidden", "true");
    const timer = window.setTimeout(() => {
      marker.remove();
      this.particles.delete(marker);
    }, PARTICLE_LIFETIME_MS);
    this.particles.set(marker, timer);
  }
}
