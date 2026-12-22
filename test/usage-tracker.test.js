const test = require("node:test");
const assert = require("node:assert/strict");
const { UsageTracker } = require("../usage-tracker");

test("starts the session at zero on the first reading", () => {
  const tracker = new UsageTracker();
  const state = tracker.update(96, 16);
  assert.equal(state.sessionUsed, 0);
  assert.equal(state.fiveHourRemaining, 96);
  assert.equal(state.weeklyRemaining, 16);
});

test("accumulates decreases in the five-hour limit", () => {
  const tracker = new UsageTracker();
  tracker.update(96, 16);
  const state = tracker.update(72, 14);
  assert.equal(state.sessionUsed, 24);
});

test("does not subtract usage when the five-hour window resets", () => {
  const tracker = new UsageTracker();
  tracker.update(20, 12);
  tracker.update(100, 12);
  const state = tracker.update(90, 11);
  assert.equal(state.sessionUsed, 10);
});

test("session usage can exceed 100 percent", () => {
  const tracker = new UsageTracker();
  tracker.update(100, 50);
  tracker.update(10, 40);
  tracker.update(100, 40);
  const state = tracker.update(47, 35);
  assert.equal(state.sessionUsed, 143);
});

test("rejects values outside the percentage range", () => {
  const tracker = new UsageTracker();
  assert.throws(() => tracker.update(101, 20), RangeError);
  assert.throws(() => tracker.update(50, -1), RangeError);
});
