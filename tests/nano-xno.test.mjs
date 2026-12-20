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
