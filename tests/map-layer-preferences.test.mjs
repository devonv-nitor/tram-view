import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import {
  readLayerVisibility,
  saveLayerVisibility,
} from "../src/lib/mapLayerPreferences.ts";

afterEach(() => {
  delete globalThis.window;
});

test("layers remember independent choices and default to on if unset", () => {
  const values = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    },
  };

  saveLayerVisibility("heatmap", false);
  saveLayerVisibility("metro", false);
  saveLayerVisibility("heatmap", true);

  assert.equal(readLayerVisibility("heatmap"), true);
  assert.equal(readLayerVisibility("routes"), true);
  assert.equal(readLayerVisibility("metro"), false);
});

test("unusable storage does not prevent reading defaults or toggling", () => {
  globalThis.window = {
    get localStorage() {
      throw new Error("storage blocked");
    },
  };
  assert.equal(readLayerVisibility("metro"), true);
  assert.doesNotThrow(() => saveLayerVisibility("metro", false));

  globalThis.window = {
    localStorage: {
      getItem: () => "invalid",
      setItem: () => {
        throw new Error("storage full");
      },
    },
  };
  assert.equal(readLayerVisibility("routes"), true);
  assert.doesNotThrow(() => saveLayerVisibility("routes", false));
});
