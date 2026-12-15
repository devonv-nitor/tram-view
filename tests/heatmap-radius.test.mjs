import assert from "node:assert/strict";
import test from "node:test";
import { heatmapRadiusPx } from "../src/map/constants.ts";

test("widest views retain their accepted radii", () => {
  const radius = (zoom) => heatmapRadiusPx(zoom, 60.1706);
  assert.equal(radius(11), 36);
  assert.equal(radius(11.5), 48);
  assert.equal(radius(12), 60);
  assert.equal(radius(12.5), (60 + radius(13)) / 2);
});

test("the extra 12 px at z14 tapers to zero at both neighbors", () => {
  const radius = (zoom) => heatmapRadiusPx(zoom, 60.1706);
  const base14 = radius(15) / 2;
  assert.ok(Math.abs(radius(13) - (84 + 2 * base14) / 3) < 1e-8);
  assert.ok(Math.abs(radius(13.5) - ((radius(13) + base14) / 2 + 6)) < 1e-8);
  assert.equal(radius(14), base14 + 12);
  assert.ok(Math.abs(radius(14.5) - (base14 * Math.SQRT2 + 6)) < 1e-8);
});

test("detail zooms retain the projected 250 metre radius", () => {
  for (const latitude of [60.1706, 60.3]) {
    for (const zoom of [15, 19]) {
      const metersPerPixel =
        (40075016.686 * Math.cos((latitude * Math.PI) / 180)) / 2 ** (zoom + 8);
      assert.equal(heatmapRadiusPx(zoom, latitude), 250 / metersPerPixel);
    }
  }
});
