import assert from "node:assert/strict";
import test from "node:test";
import { describeDeviation } from "../src/lib/format.ts";

test("long deviations retain the reported sign and direction", () => {
  for (const [seconds, compact, text] of [
    [350, "+5m 50s", "5m 50s ahead of schedule"],
    [-650, "-10m 50s", "10m 50s behind schedule"],
  ]) {
    const result = describeDeviation(seconds);
    assert.equal(result.compact, compact);
    assert.equal(result.text, text);
    assert.equal(result.seconds, seconds);
  }
});

test("switch strictly above one minute and keep two remainder digits", () => {
  for (const [seconds, compact] of [
    [-61, "-1m 01s"],
    [-60, "-60 s"],
    [0, "0 s"],
    [60, "+60 s"],
    [61, "+1m 01s"],
    [120, "+2m 00s"],
    [null, "—"],
  ]) {
    assert.equal(describeDeviation(seconds).compact, compact);
  }
});
