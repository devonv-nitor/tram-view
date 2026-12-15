import assert from "node:assert/strict";
import test from "node:test";
import { heatmapRadiusPx } from "../src/map/constants.ts";

test("widest views limit overlap without changing the accepted z13+ ramp", () => {
  const radius = (zoom) => heatmapRadiusPx(zoom, 60.1706);
  assert.equal(radius(11), 36);
  assert.equal(radius(11.5), 48);
  assert.equal(radius(12), 60);
  assert.equal(radius(12.5), (60 + radius(13)) / 2);
  for (const zoom of [13, 13.5]) {
    const previous = 84 + ((zoom - 11) / 3) * (radius(14) - 84);
    assert.ok(Math.abs(radius(zoom) - previous) < 1e-8);
  }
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
