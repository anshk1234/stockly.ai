import { getCalendar } from "trading-sessions";

const nyseCalendar = getCalendar("XNYS");

const US_INDEX_SYMBOLS = new Set([
  "^GSPC",
  "^IXIC",
  "^DJI",
  "^RUT",
  "^NDX",
  "^NYA",
  "^VIX",
  "^MID",
  "^OEX",
  "^SOX",
]);

function parseClockMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map((n) => parseInt(n, 10));
  return (h || 0) * 60 + (m || 0);
}

/**
 * Returns true only for US equity/ETF tickers and US benchmark indices so
 * international indices (^FTSE, ^N225), foreign exchange suffixes (.L, .T, .HK),
 * forex (=X), futures (=F), and crypto (-USD) are not filtered by XNYS holidays.
 */
export function isUsMarketListing(symbol) {
  if (!symbol || typeof symbol !== "string") {
    return true;
  }
  const upper = symbol.trim().toUpperCase();
  if (!upper) {
    return true;
  }
  if (upper.endsWith("=X") || upper.endsWith("=F") || upper.endsWith("-USD")) {
    return false;
  }
  if (upper.startsWith("^")) {
    return US_INDEX_SYMBOLS.has(upper);
  }
  if (upper.includes(".")) {
    return false;
  }
  return true;
}

/**
 * Determines whether an intraday candle timestamp falls within the regular
 * trading session, applying the NYSE/NASDAQ holiday and 13:00 ET early-close
 * calendar exclusively to US listings while preserving prior clock bounds for
 * international indices, forex, and futures.
 */
export function isRegularSessionCandle(
  timestampMs,
  targetTz,
  isIndia,
  symbol
) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: targetTz,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "numeric",
      minute: "numeric",
    }).formatToParts(new Date(timestampMs));

    const year = parts.find((p) => p.type === "year")?.value || "1970";
    const month = parts.find((p) => p.type === "month")?.value || "01";
    const day = parts.find((p) => p.type === "day")?.value || "01";
    const hourStr = parts.find((p) => p.type === "hour")?.value || "0";
    const minStr = parts.find((p) => p.type === "minute")?.value || "0";
    const totalMins = parseInt(hourStr, 10) * 60 + parseInt(minStr, 10);

    if (isIndia) {
      // NSE regular session: 9:15 AM to 3:30 PM (555 to 930 mins)
      return totalMins >= 555 && totalMins <= 930;
    }

    if (!isUsMarketListing(symbol)) {
      // Preserve prior 9:30 AM to 4:00 PM fallback for non-US symbols/forex/futures
      return totalMins >= 570 && totalMins <= 960;
    }

    const session = nyseCalendar.getSession(`${year}-${month}-${day}`);
    if (!session) {
      return false;
    }
    const openMins = parseClockMinutes(session.openLocal);
    const closeMins = parseClockMinutes(session.closeLocal);
    return totalMins >= openMins && totalMins <= closeMins;
  } catch {
    return true;
  }
}
