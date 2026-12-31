import test from "node:test";
import assert from "node:assert/strict";
import { getCalendar } from "trading-sessions";

// Verify compiled Next/TS logic directly via node strip-types on regularSessionFilter.ts
import { isRegularSessionCandle } from "./regularSessionFilter.ts";

test("filters out NYSE holidays and post-13:00 ET early-close candles while preserving regular sessions", () => {
  const tz = "America/New_York";
  // Regular Wednesday 2026-11-25 11:00 EST (16:00 UTC) and 16:00 EST close (21:00 UTC)
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-25T16:00:00Z"), tz, false), true);
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-25T21:00:00Z"), tz, false), true);
  // Pre-market 08:45 EST (13:45 UTC)
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-25T13:45:00Z"), tz, false), false);
  // Thanksgiving holiday 2026-11-26 11:00 EST (16:00 UTC)
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-26T16:00:00Z"), tz, false), false);
  // Juneteenth holiday 2026-06-19 11:00 EDT (15:00 UTC)
  assert.equal(isRegularSessionCandle(Date.parse("2026-06-19T15:00:00Z"), tz, false), false);
  // Black Friday early close 2026-11-27: 12:30 EST (17:30 UTC) open, 13:00 EST (18:00 UTC) close, 14:30 EST (19:30 UTC) after-hours
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-27T17:30:00Z"), tz, false), true);
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-27T18:00:00Z"), tz, false), true);
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-27T19:30:00Z"), tz, false), false);
  // NSE India regular session preserved (10:00 IST = 04:30 UTC)
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-26T04:30:00Z"), "Asia/Kolkata", true), true);
  assert.ok(getCalendar("XNYS"));
});
