import assert from "node:assert/strict";
import test from "node:test";
import { heatmapRadiusPx } from "../src/map/constants.ts";

test("overview halos taper in screen space toward the detailed footprint", () => {
  const radius = (zoom) => heatmapRadiusPx(zoom, 60.1706);
  assert.equal(radius(11), 84);
  assert.ok(radius(11) > radius(12) && radius(12) > radius(13));
  assert.ok(radius(13) > radius(14));
  assert.ok(Math.abs(radius(12.5) - (84 + radius(14)) / 2) < 1e-8);
});

test("detail zooms retain the projected 250 metre radius", () => {
  for (const latitude of [60.1706, 60.3]) {
    for (const zoom of [14, 15, 19]) {
      const metersPerPixel =
        (40075016.686 * Math.cos((latitude * Math.PI) / 180)) / 2 ** (zoom + 8);
      assert.equal(heatmapRadiusPx(zoom, latitude), 250 / metersPerPixel);
    }
  }
});
