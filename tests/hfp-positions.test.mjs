import assert from "node:assert/strict";
import test from "node:test";
import {
  cacheLatestPosition,
  parseHfpPosition,
  vehicleKey,
} from "../src/lib/hfp.ts";

function report(tst, lat, fields = {}) {
  return parseHfpPosition(
    JSON.stringify({
      VP: {
        oper: 40,
        veh: 423,
        dir: "1",
        route: "1004",
        tst: `2026-12-16T06:57:${tst}Z`,
        lat,
        long: 24.94,
        ...fields,
      },
    }),
  );
}

test("a late report cannot rewind a marker or replace its metadata", () => {
  const positions = new Map();
  const first = report("30", 60.17);
  const forward = report("32", 60.171, { drst: 0 });
  const late = report("31", 60.1705, { drst: 1 });
  const reverse = report("33", 60.1705, { hdg: 180 });
  const key = vehicleKey(first);

  for (const position of [first, forward, late]) {
    cacheLatestPosition(positions, position);
  }
  assert.equal(positions.get(key), forward);

  cacheLatestPosition(positions, reverse);
  assert.equal(positions.get(key), reverse);
});

test("equal report times still update metadata, and ordering is per vehicle", () => {
  const positions = new Map();
  const tram = report("32", 60.171, { drst: 0 });
  const sameTime = report("32", 60.171, { drst: 1 });
  const metro = {
    ...report("28", 60.18, { oper: 50 }),
    mode: "metro",
  };

  for (const position of [tram, sameTime, metro]) {
    cacheLatestPosition(positions, position);
  }
  assert.equal(positions.get(vehicleKey(tram)), sameTime);
  assert.equal(positions.get(vehicleKey(metro)), metro);
});
