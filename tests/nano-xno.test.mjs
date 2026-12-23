import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("Nano (XNO) is registered alongside the other cryptocurrencies", () => {
  const tickerLogo = read("src/components/ui/TickerLogo.tsx");
  assert.match(tickerLogo, /"XNO-USD":\s*"nano\.org"/);
  assert.match(tickerLogo, /XNO:\s*"nano\.org"/);
  assert.match(tickerLogo, /"XRP",\s*"XNO"/);

  const yahoo = read("src/lib/yahoo.ts");
  assert.match(yahoo, /"XNO-USD":\s*\{\s*name:\s*"Nano",\s*currency:\s*"USD"\s*\}/);
  assert.ok(
    yahoo.match(/symbols = \[[^\]]*"XNO-USD"[^\]]*\]/g)?.length >= 3,
    "XNO-USD should be in the crypto, popular and CRYPTO top-asset symbol lists"
  );

  const leaderboard = read("src/app/api/crypto/leaderboard/route.ts");
  assert.match(leaderboard, /"XNO-USD":\s*\{\s*name:\s*"Nano",\s*displaySymbol:\s*"XNOUSD"\s*\}/);
  assert.match(leaderboard, /ALL_EXCHANGES_SYMBOLS\s*=\s*\[[^\]]*"XNO-USD"/s);
});

test("logo-fallback helpers scope progress to the ticker and its sources", async () => {
  const { logoProgressKey, syncLogoProgress, nextLogoStage } = await import("../src/lib/logo-fallback.mjs");
  const favicon = "https://www.google.com/s2/favicons?domain=nseindia.com&sz=128";
  const a = logoProgressKey("ICICIBANK.NS", ["https://g/icici", "https://p/ICICIBANK"]);
  const b = logoProgressKey("TATAPOWER.NS", ["https://g/tata", "https://p/TATAPOWER"]);

  // A's first source fails: A moves to its second source.
  let p = { key: a, stage: 0 };
  p = nextLogoStage(p, a);
  assert.equal(syncLogoProgress(p, a).stage, 1);

  // The row switches to B: B starts at its first source.
  p = syncLogoProgress(p, b);
  assert.deepEqual(p, { key: b, stage: 0 });

  // Back to A with no error on B: A starts again at its first source.
  p = syncLogoProgress(p, a);
  assert.deepEqual(p, { key: a, stage: 0 });

  // Two symbols with the same source list still have separate progress.
  const nsei = logoProgressKey("^NSEI", [favicon]);
  const bank = logoProgressKey("^NSEBANK", [favicon]);
  assert.notEqual(nsei, bank);
  p = nextLogoStage({ key: nsei, stage: 0 }, nsei);
  assert.equal(syncLogoProgress(p, bank).stage, 0);

  // Same key: the progress object is kept, so the component does not re-set it.
  const same = { key: a, stage: 1 };
  assert.equal(syncLogoProgress(same, a), same);
});

test("TickerLogo takes its fallback progress from the logo-fallback helpers", () => {
  // The helpers above only protect TickerLogo if it uses them: keyed on the
  // symbol, synced on every render, advanced on error.
  const tickerLogo = read("src/components/ui/TickerLogo.tsx");
  assert.match(tickerLogo, /logoProgressKey\(symbol, sources\.map\(/);
  assert.match(tickerLogo, /const current = syncLogoProgress\(progress, progressKey\);/);
  assert.match(tickerLogo, /if \(current !== progress\) \{\s*(\/\/[^\n]*\n\s*)*setProgress\(current\);/);
  assert.match(tickerLogo, /setProgress\(\(prev\) => nextLogoStage\(prev, progressKey\)\)/);
  assert.match(tickerLogo, /const stage = current\.stage;/);
});
