import test from "node:test";
import assert from "node:assert/strict";
import { getCalendar } from "trading-sessions";
import { isRegularSessionCandle, isUsMarketListing } from "./regularSessionFilter.mjs";

test("filters out NYSE holidays and post-13:00 ET early-close candles for US equities while preserving non-US symbols", () => {
  const tz = "America/New_York";
  // Regular Wednesday 2026-11-25 11:00 EST (16:00 UTC) and 16:00 EST close (21:00 UTC)
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-25T16:00:00Z"), tz, false, "AAPL"), true);
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-25T21:00:00Z"), tz, false, "AAPL"), true);
  // Pre-market 08:45 EST (13:45 UTC)
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-25T13:45:00Z"), tz, false, "AAPL"), false);
  // Thanksgiving holiday 2026-11-26 10:00 EST (15:00 UTC) & 11:00 EST (16:00 UTC) excluded for US listings
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-26T15:00:00Z"), tz, false, "AAPL"), false);
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-26T16:00:00Z"), tz, false, "^GSPC"), false);
  // International indices (^FTSE), forex (EURUSD=X), and futures (ES=F) are NOT dropped on US Thanksgiving
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-26T15:00:00Z"), tz, false, "^FTSE"), true);
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-26T15:00:00Z"), tz, false, "EURUSD=X"), true);
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-26T15:00:00Z"), tz, false, "ES=F"), true);
  assert.equal(isUsMarketListing("BRK-B"), true);
  assert.equal(isUsMarketListing("^FTSE"), false);
  assert.equal(isUsMarketListing("000001.SS"), false);
  // Juneteenth holiday 2026-06-19 11:00 EDT (15:00 UTC)
  assert.equal(isRegularSessionCandle(Date.parse("2026-06-19T15:00:00Z"), tz, false, "MSFT"), false);
  // Black Friday early close 2026-11-27: 12:30 EST (17:30 UTC) open, 13:00 EST (18:00 UTC) close, 14:30 EST (19:30 UTC) after-hours
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-27T17:30:00Z"), tz, false, "NVDA"), true);
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-27T18:00:00Z"), tz, false, "NVDA"), true);
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-27T19:30:00Z"), tz, false, "NVDA"), false);
  // NSE India regular session preserved (10:00 IST = 04:30 UTC)
  assert.equal(isRegularSessionCandle(Date.parse("2026-11-26T04:30:00Z"), "Asia/Kolkata", true, "RELIANCE.NS"), true);
  assert.ok(getCalendar("XNYS"));
});
